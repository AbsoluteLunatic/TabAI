const { json } = require("express");
const { TabModel } = require("../models/tabModel");
const { spawn } = require('child_process');
const { promisify } = require('util');
const { pipeline } = require('stream');
const fs = require('fs').promises;
const path = require('path');


exports.getAllTabs = async (req, res, next) => {
    try{
        const page = Number.parseInt(req.query.page) || 1; 
        const limit = 20; 
        const skip = (page - 1) * limit;

        if (page < 1 || isNaN(page)) {
            return res.status(400).json({ msg: "Invalid page number. Page must be a positive integer." });
        }
        const totalTabs = await TabModel.countDocuments({ isPublic: true });
        if(totalTabs === 0){
          return res.status(200).json({tabs: [], page: 1, totalPages: 0,  totalTabs: 0});
        }
        const totalPages = Math.ceil(totalTabs / limit);
                if (page > totalPages) {
                    return res.status(400).json({
                        msg: `Page number exceeds the total number of pages. Total pages available: ${totalPages}.`
                    });
                }
        const tabs = await TabModel.find({isPublic:true}, '-isPublic -__v').skip(skip).limit(limit).lean();
        res.json({ tabs, page, totalPages, totalTabs });
    }catch(error){
        next(error);
    }
};

exports.getTab = async (req, res, next) => {
  try{
    const tab = await TabModel.findById(req.params.id);
    if(!tab)
    {
      return res.status(404).json({
          msg: "The requested tab does not exist."     
      });
    }
    if (!tab.isPublic)
    {
      if(!req.user || tab.userId.toString() !== req.user.id.toString())
      return res.status(401).json({
        msg: "You aren't permitted to view this tab."
      })
    }
    res.status(200).json(tab);
  } catch(err){
    next(err);
  }
};

exports.createTab = async (req, res, next) => {
      try{
        const { ytlink, song_name, artist_name, isPublic } = req.body;

        if (!ytlink || !song_name || !artist_name) {
           return res.status(400).json({ msg: 'Missing required fields.' });
        }
        
        const userId = req.user.id;

        const tabfile = await generateTab(ytlink); 
    
        const tab = new TabModel({
            song_name,
            artist_name,
            userId,
            isPublic,
            tab_file: {
              data: tabfile, 
              contentType: 'application/zip',
              filename: 'generated_tab.mxl' 
            }
          });
    
        await tab.save();
    
        res.status(201).json(tab);

      } catch(err) {
        next(err);
      }
};

exports.deleteTab = async (req, res, next) => {
 try {
    const tabToDelete = await TabModel.findById(req.params.id);
    if (!tabToDelete) {
      return res.status(404).json({ msg: 'Tab not found.' });
    }

    if (req.user.id !== tabToDelete.userId && req.user.role !== 'admin') {
      return res.status(403).json({ msg: "You can't delete another user's tab." });
    }

    await TabModel.deleteOne({ _id: tabToDelete.id });

    res.status(200).json({ msg: 'Tab deleted' });
  } catch (err) {
    next(err);
  }
};

exports.searchTab = async (req, res, next) => {
  try{
    const q = req.query.q?.trim();
  const page = parseInt(req.query.page) || 1;
  const per_page = parseInt(req.query.per_page) || 10;
  const skip = (page - 1) * per_page;

  let query = {};

  if (q) {
    const regex = new RegExp(q, 'i'); 
    query = {
      $or: [
        { song_name: regex },
        { artist_name: regex }
      ]
    };
  }
  query.isPublic = true;
  const total = await TabModel.countDocuments(query);
  const tabs = await TabModel.find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(per_page)
    .lean();

  res.json({
    total,
    current_page: page,
    per_page,
    total_pages: Math.ceil(total / per_page),
    tabs
  });
  
  } catch(err){
    next(err);
  }
};

exports.getMyTabs = async(req, res, next) => {
  try{
    const tabs = await TabModel.find({userId:req.user.id});
    res.status(200).json(tabs);
  } catch(err){
    next(err);
  }
}

exports.togglePublic = async (req, res, next) => {
  try {
    const updatedTab = await TabModel.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id }, 
      { $bit: { isPublic: { xor: 1 } } },
      { new: true }
    );

    if (!updatedTab) {
      return res.status(404).json({ msg: 'Tab not found or unauthorized.' });
    }

    res.status(200).json({
      msg: 'Tab publicity toggled successfully',
      isPublic: updatedTab.isPublic
    });
  } catch (err) {
    next(err);
  }
};
const generateTab = async (ytlink) => {
    const pythonPath = path.join(process.cwd(), 'env', 'Scripts', 'python.exe');
    const scriptPath = path.join(process.cwd(), 'predict.py');
  return new Promise((resolve, reject) => {
    const proc = spawn(pythonPath, [scriptPath,'--yt_link', ytlink], { cwd: process.cwd() });
    let data = Buffer.alloc(0);
    proc.stdout.on('data', chunk => data = Buffer.concat([data, chunk]));
    proc.stderr.on('data', err => console.error(err.toString()));
    proc.on('close', code => {
      if (code === 0) resolve(data);
      else reject(new Error(`Script exited with code ${code}`));
    });
  });
};

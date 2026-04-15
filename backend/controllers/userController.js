const { UserModel, getToken,} = require("../models/userModel")
const bcrypt = require("bcrypt")

exports.listAllUsers = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1; 
        const limit = 20; 
        const skip = (page - 1) * limit;

        if (page < 1 || isNaN(page)) {
            return res.status(400).json({ msg: "Invalid page number. Page must be a positive integer." });
        }

        const sortField = req.query.sortBy || 'createdAt'; 
        const sortOrder = req.query.sortOrder === 'desc' ? -1 : 1; 

        const validSortFields = ['name', 'email', 'createdAt'];
        if (!validSortFields.includes(sortField)) {
            return res.status(400).json({ msg: "Invalid sort field." });
        }

        const totalUsers = await UserModel.countDocuments();
        const totalPages = Math.ceil(totalUsers / limit);
        if (page > totalPages) {
            return res.status(400).json({
                msg: `Page number exceeds the total number of pages. Total pages available: ${totalPages}.`
            });
        }

        const users = await UserModel.find({}, '-password -__v').skip(skip).limit(limit).sort({[sortField]: sortOrder});
        res.json({users, page, totalPages: Math.ceil(totalUsers / limit), totalUsers, sortBy: sortField, sortOrder: sortOrder === 1 ? 'asc' : 'desc', });
    } catch (err) {
        next(err);
     }
};

exports.createNewUser = async (req, res, next) => {
  try{
    const { password, ...rest } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);


    const user = new UserModel({ ...rest, password: hashedPassword });

    await user.save();

    const { password: _, ...sanitizedUser } = user.toObject();

    res.status(201).json(sanitizedUser);
  } catch(err) {
    next(err);
  }

};

exports.getMyInfo = async(req, res, next) => {
    try {
        const user = await UserModel.findById(req.user.id).select('-password -__v');

    if (!user) return res.status(404).json({ msg: 'User not found' });

    const { password: _, ...sanitizedUser } = user.toObject();

    res.status(200).json(sanitizedUser);
}    catch (err) {
        next(err);
    };
};

exports.getUserInfo = async(req, res, next) => {
    try {
        const user = await UserModel.findById(req.params.id).select('-password -__v');

    if (!user) return res.status(404).json({ msg: 'User not found' });

     const { password: _, ...sanitizedUser } = user.toObject();

    res.status(200).json(sanitizedUser);
}    catch (err) {
        next(err);
    };    
};

exports.login = async(req, res, next) => {
    try {
        const { usernameOrEmail, password } = req.body;
    
        let user;
        if (usernameOrEmail.includes('@')) {
          user = await UserModel.findOne({ email: usernameOrEmail });
        } else {
          user = await UserModel.findOne({ username: usernameOrEmail });
        }
    
        if (!user) {
          return res.status(401).json({ msg: 'Invalid username/email or password' });
        }
    
        if (user.isActive === false) {
          return res.status(403).json({ msg: 'Account is deactivated' });
        }
    
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
          return res.status(401).json({ msg: 'Invalid username/email or password' });
        }
    
        const token = getToken(user._id, user.role);
    
        res.status(200).json({
          msg: 'Login successful',
          token,
          user: {
            username: user.username,
            email: user.email,
            role: user.role
          }
        });
    
      } catch (err) {
       next(err);
      }
};

exports.toggleActive = async(req, res, next) => {
  try {
     const updatedUser = await UserModel.findOneAndUpdate(
          { _id: req.user.id }, 
          { $bit: { isActive: { xor: 1 } } },
          { new: true }
        );

if (!updatedUser) return res.status(404).json({ msg: 'User not found' });

res.status(200).json({ msg: 'User status updated successfully', isActive: updatedUser.isActive });
}    catch (err) {
    next(err);
  }
};

exports.deleteUser = async(req, res, next) => {
  try {
    const userToDelete = await UserModel.findById(req.params.id);
    if (!userToDelete) {
      return res.status(404).json({ msg: 'User not found' });
    }

    if (req.user.id === userToDelete.id) {
      return res.status(403).json({ msg: "You can't delete your own account" });
    }

    if (userToDelete.role === 'admin') {
      return res.status(403).json({ msg: "You can't delete another admin" });
    }

    await UserModel.deleteOne({ _id: userToDelete.id });

    res.status(200).json({ msg: 'User deleted' });
  } catch (err) {
    next(err);
  }
};

exports.editUser = async(req,res,next) => {
  try{
    const { email, username, currentPassword, newPassword } = req.body;

    const user = await UserModel.findById(req.user.id);

    if (!user) return res.status(404).json({ msg: 'User not found' });
    
    if (email && email !== user.email) {
      const emailExists = await UserModel.findOne({ email });
      if (emailExists) 
        return res.status(400).json({ msg: 'Email is already taken' });
      user.email = email;
    }

    if (username && username !== user.username) {
      const usernameExists = await UserModel.findOne({ username });
      if (usernameExists) 
        return res.status(400).json({ msg: 'Username is already taken' });
      user.username = username;
    }

    if (newPassword)  
    {
      if(!currentPassword)
      return res.status(400).json({ msg: 'Current password required to change password' });
      
      const isMatch = await bcrypt.compare(currentPassword, user.password);
      if (!isMatch) 
        return res.status(401).json({ msg: 'Current password is incorrect' });

      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(newPassword, salt);
    }
      
    await user.save();

    res.status(200).json({ msg: 'User info updated successfully' });

  } catch(err){
    next(err);
  }
};

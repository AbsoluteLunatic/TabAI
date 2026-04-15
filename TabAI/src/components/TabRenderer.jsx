"use client"

import { useState, useEffect } from "react"
import { ChevronDown } from "lucide-react"
import JSZip from "jszip"

const TabRenderer = ({ tabData }) => {
  const [selectedPartId, setSelectedPartId] = useState("")
  const [guitarParts, setGuitarParts] = useState([])
  const [xmlDoc, setXmlDoc] = useState(null)
  const [error, setError] = useState("")

  useEffect(() => {
    if (tabData && tabData.data) {
      try {
        // Handle different data formats
        let binaryData = null

        if (tabData.data.data) {
          // Buffer format from MongoDB
          binaryData = new Uint8Array(tabData.data.data)
        } else if (Array.isArray(tabData.data)) {
          // Array buffer format
          binaryData = new Uint8Array(tabData.data)
        } else if (tabData.data instanceof ArrayBuffer) {
          // ArrayBuffer format
          binaryData = new Uint8Array(tabData.data)
        } else if (typeof tabData.data === "string") {
          // String format - try to parse as XML directly
          parseXML(tabData.data)
          return
        } else {
          throw new Error("Unsupported data format")
        }

        // Check if it's a ZIP file (MXL format)
        const isZip = binaryData[0] === 0x50 && binaryData[1] === 0x4b // "PK" signature

        if (isZip) {
          // This is a ZIP file, extract it
          extractMXL(binaryData)
        } else {
          // Try to parse as direct XML
          const xmlString = new TextDecoder().decode(binaryData)
          parseXML(xmlString)
        }
      } catch (err) {
        setError(`Error loading tab: ${err.message}`)
      }
    }
  }, [tabData])

  const extractMXL = async (binaryData) => {
    try {
      const zip = await JSZip.loadAsync(binaryData)

      // Look for XML files in various locations
      const possibleFiles = []

      // Check all files in the archive
      zip.forEach((relativePath, file) => {
        if (!file.dir && relativePath.endsWith(".xml")) {
          // Skip META-INF files but include everything else
          if (!relativePath.startsWith("META-INF/")) {
            possibleFiles.push({
              path: relativePath,
              file: file,
            })
          }
        }
      })

      // Sort by preference - root level files first, then by name
      possibleFiles.sort((a, b) => {
        const aDepth = a.path.split("/").length
        const bDepth = b.path.split("/").length

        if (aDepth !== bDepth) {
          return aDepth - bDepth // Prefer files closer to root
        }

        // Prefer certain filenames
        const preferredNames = ["score.xml", "music.xml", "musicxml.xml"]
        const aPreferred = preferredNames.includes(a.path.toLowerCase())
        const bPreferred = preferredNames.includes(b.path.toLowerCase())

        if (aPreferred && !bPreferred) return -1
        if (!aPreferred && bPreferred) return 1

        return a.path.localeCompare(b.path)
      })

      if (possibleFiles.length === 0) {
        // If no XML files found, list all files for debugging
        const allFiles = []
        zip.forEach((relativePath, file) => {
          if (!file.dir) {
            allFiles.push(relativePath)
          }
        })
        throw new Error(`No XML files found in MXL archive. Found files: ${allFiles.join(", ")}`)
      }

      // Try the first (most preferred) XML file
      const scoreFile = possibleFiles[0].file
      const xmlContent = await scoreFile.async("string")

      if (!xmlContent || xmlContent.trim().length === 0) {
        throw new Error("XML file is empty")
      }

      parseXML(xmlContent)
    } catch (zipError) {
      setError(`Error extracting MXL file: ${zipError.message}`)
    }
  }

  const parseXML = (xmlString) => {
    try {
      if (!xmlString || typeof xmlString !== "string") {
        throw new Error("Invalid XML content")
      }

      const parser = new DOMParser()
      const doc = parser.parseFromString(xmlString.trim(), "text/xml")

      const parseErrors = doc.getElementsByTagName("parsererror")
      if (parseErrors.length > 0) {
        const errorText = parseErrors[0].textContent || "Unknown parsing error"
        throw new Error(`XML parsing error: ${errorText}`)
      }

      // Check for valid MusicXML structure
      const scorePartwise = doc.getElementsByTagName("score-partwise")[0]
      const scoreTimewise = doc.getElementsByTagName("score-timewise")[0]

      if (!scorePartwise && !scoreTimewise) {
        throw new Error("Invalid MusicXML file: no score-partwise or score-timewise element found")
      }

      setXmlDoc(doc)
      const parts = getGuitarParts(doc)
      setGuitarParts(parts)

      if (parts.length > 0) {
        setSelectedPartId(parts[0].id)
      } else {
        // If no guitar parts found, show all parts
        const allParts = getAllParts(doc)
        setGuitarParts(allParts)
        if (allParts.length > 0) {
          setSelectedPartId(allParts[0].id)
        } else {
          setError("No parts found in this MusicXML file")
        }
      }
    } catch (err) {
      setError(`Error parsing XML: ${err.message}`)
    }
  }

  // Add this new function to get all parts if no guitar parts are found
  const getAllParts = (xmlDoc) => {
    const allParts = []
    const scoreParts = xmlDoc.getElementsByTagName("score-part")

    for (const scorePart of scoreParts) {
      const partId = scorePart.getAttribute("id")
      const partName = scorePart.getElementsByTagName("part-name")[0]?.textContent || `Part ${partId}`

      allParts.push({
        id: partId,
        name: partName,
      })
    }

    return allParts
  }

  const getGuitarParts = (xmlDoc) => {
    const guitarParts = []
    const scoreParts = xmlDoc.getElementsByTagName("score-part")
    const parts = xmlDoc.getElementsByTagName("part")

    for (const scorePart of scoreParts) {
      const partId = scorePart.getAttribute("id")
      const partName = scorePart.getElementsByTagName("part-name")[0]?.textContent || "Unknown Part"
      const instrumentSound = scorePart.getElementsByTagName("instrument-sound")[0]?.textContent || ""

      // Check if it's a guitar part
      const isGuitar =
        instrumentSound.toLowerCase().includes("guitar") ||
        partName.toLowerCase().includes("guitar") ||
        partName.toLowerCase().includes("gtr") ||
        partName.toLowerCase().includes("guit")

      // Also check if the part has TAB notation
      const part = Array.from(parts).find((p) => p.getAttribute("id") === partId)
      let hasTab = false

      if (part) {
        const attributes = part.getElementsByTagName("attributes")[0]
        if (attributes) {
          const clefs = attributes.getElementsByTagName("clef")
          for (const clef of clefs) {
            const sign = clef.getElementsByTagName("sign")[0]?.textContent
            if (sign === "TAB") {
              hasTab = true
              break
            }
          }
        }
      }

      // Include all parts for now, we'll filter later if needed
      if (isGuitar || hasTab || guitarParts.length === 0) {
        guitarParts.push({
          id: partId,
          name: partName,
        })
      }
    }

    return guitarParts
  }

  const renderSinglePart = (partId) => {
    if (!xmlDoc) return null

    const part = Array.from(xmlDoc.getElementsByTagName("part")).find((p) => p.getAttribute("id") === partId)

    if (!part) return null

    const scoreParts = xmlDoc.getElementsByTagName("score-part")
    const scorePart = Array.from(scoreParts).find((sp) => sp.getAttribute("id") === partId)
    const partName = scorePart?.getElementsByTagName("part-name")[0]?.textContent || partId

    // Get string tuning information
    const attributes = part.getElementsByTagName("attributes")[0]
    let stringCount = 6
    let tunings = ["E", "B", "G", "D", "A", "E"] // Default guitar tuning

    if (attributes) {
      const staffDetails = attributes.getElementsByTagName("staff-details")[0]
      if (staffDetails) {
        const staffLines = staffDetails.getElementsByTagName("staff-lines")[0]
        if (staffLines) {
          stringCount = Number.parseInt(staffLines.textContent) || 6
        }

        const staffTunings = staffDetails.getElementsByTagName("staff-tuning")
        if (staffTunings.length > 0) {
          tunings = []
          for (let i = 0; i < stringCount; i++) {
            tunings[i] = "E" // Default
          }

          for (const tuning of staffTunings) {
            const line = Number.parseInt(tuning.getAttribute("line"))
            const step = tuning.getElementsByTagName("tuning-step")[0]?.textContent || "E"
            if (line && line <= stringCount) {
              tunings[line - 1] = step
            }
          }
        }
      }
    }

    const measures = part.getElementsByTagName("measure")
    const renderedMeasures = []

    for (let i = 0; i < measures.length; i++) {
      const measure = measures[i]
      const measureNum = measure.getAttribute("number")

      // Create tab lines
      const tabLines = Array.from({ length: stringCount }, () => [])

      // Get all notes in the measure
      const notes = measure.getElementsByTagName("note")
      let maxBeats = 0

      // Process each note
      for (const note of notes) {
        const isRest = note.getElementsByTagName("rest").length > 0
        const isChord = note.getElementsByTagName("chord").length > 0

        if (!isRest) {
          const technical = note.getElementsByTagName("technical")[0]
          if (technical) {
            const string = technical.getElementsByTagName("string")[0]?.textContent
            const fret = technical.getElementsByTagName("fret")[0]?.textContent

            if (string && fret !== undefined) {
              const stringIndex = Number.parseInt(string) - 1
              if (stringIndex >= 0 && stringIndex < stringCount) {
                if (!isChord) {
                  // Ensure all strings have the same number of positions
                  const currentLength = Math.max(...tabLines.map((line) => line.length))
                  for (let j = 0; j < stringCount; j++) {
                    while (tabLines[j].length < currentLength) {
                      tabLines[j].push("-")
                    }
                    if (j === stringIndex) {
                      tabLines[j].push(fret.toString())
                    } else {
                      tabLines[j].push("-")
                    }
                  }
                  maxBeats = Math.max(maxBeats, tabLines[0].length)
                } else {
                  // For chords, place the fret on the appropriate string at the current position
                  if (tabLines[stringIndex].length > 0) {
                    tabLines[stringIndex][tabLines[stringIndex].length - 1] = fret.toString()
                  }
                }
              }
            }
          } else {
            // Note without tablature info, add placeholder
            const currentLength = Math.max(...tabLines.map((line) => line.length))
            for (let j = 0; j < stringCount; j++) {
              while (tabLines[j].length <= currentLength) {
                tabLines[j].push("-")
              }
            }
            maxBeats = Math.max(maxBeats, tabLines[0].length)
          }
        }
      }

      // Ensure all lines have the same length and minimum content
      const finalLength = Math.max(maxBeats, 8) // Minimum 8 beats per measure
      for (let j = 0; j < stringCount; j++) {
        while (tabLines[j].length < finalLength) {
          tabLines[j].push("-")
        }
      }

      renderedMeasures.push({
        number: measureNum,
        tabLines,
        tunings,
        stringCount,
      })
    }

    return { partName, measures: renderedMeasures }
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-md">
        <p>{error}</p>
      </div>
    )
  }

  if (!xmlDoc) {
    return (
      <div className="bg-gray-50 px-6 py-4 rounded-md">
        <p className="text-gray-600">Loading tab data...</p>
      </div>
    )
  }

  if (guitarParts.length === 0) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 px-6 py-4 rounded-md">
        <p>No guitar parts found in this tab.</p>
      </div>
    )
  }

  const currentPart = renderSinglePart(selectedPartId)

  if (!currentPart) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-md">
        <p>Error rendering tab part.</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      {/* Part Selector */}
      {guitarParts.length > 1 && (
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center space-x-4">
            <label htmlFor="partSelect" className="text-base font-medium text-gray-700">
              Select Part:
            </label>
            <div className="relative">
              <select
                id="partSelect"
                value={selectedPartId}
                onChange={(e) => setSelectedPartId(e.target.value)}
                className="appearance-none bg-white border border-gray-300 rounded-md px-4 py-2 pr-8 text-base focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              >
                {guitarParts.map((part) => (
                  <option key={part.id} value={part.id}>
                    {part.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
            </div>
          </div>
        </div>
      )}

      {/* Tab Content */}
      <div className="p-6">
        {guitarParts.length > 1 && <h3 className="text-xl font-semibold text-gray-800 mb-6">{currentPart.partName}</h3>}

        {/* Measure count info */}
        <div className="mb-6 p-4 bg-blue-50 rounded-md">
          <p className="text-blue-800 text-sm">
            <strong>Total Measures:</strong> {currentPart.measures.length}
          </p>
        </div>

        {/* Measures grid - responsive layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {currentPart.measures.map((measure, index) => (
            <div key={index} className="relative border border-gray-200 rounded-lg p-4 bg-gray-50">
              <div className="absolute -top-3 left-3 bg-white px-2 py-1 text-sm font-medium text-gray-600 border border-gray-200 rounded">
                Measure {measure.number}
              </div>

              <div className="mt-2 font-mono text-sm leading-relaxed overflow-x-auto">
                {/* Render tab lines in reverse order (high strings on top) */}
                {Array.from({ length: measure.stringCount }, (_, i) => i).map((stringIndex) => {
                  const tuning = measure.tunings[stringIndex] || "E"
                  const lineContent = measure.tabLines[stringIndex].join("-")
                  return (
                    <div key={stringIndex} className="whitespace-nowrap">
                      <span className="inline-block w-6 font-bold text-gray-600 text-right mr-2">{tuning}</span>
                      <span className="text-gray-800">|{lineContent}|</span>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Back to top button for long tabs */}
        {currentPart.measures.length > 12 && (
          <div className="mt-8 text-center">
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="bg-purple-600 text-white px-6 py-2 rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
            >
              Back to Top
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default TabRenderer

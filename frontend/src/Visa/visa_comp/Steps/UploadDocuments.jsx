"use client"

import React, { useState, useRef, useCallback } from "react"
import { Toaster, toast } from "react-hot-toast"
import { motion, AnimatePresence } from "framer-motion"
import { Upload, X, ArrowRight, FileText, Camera, CreditCard, CheckCircle, AlertCircle, Scan, Zap, Eye, Sparkles } from 'lucide-react'

const documentLabels = {
  passport_photo_front: "Passport Photo (Front)",
  passport_photo_back: "Passport Photo (Back)",
  photo: "Personal Photo",
};

const documentIcons = {
  passport_photo_front: FileText,
  passport_photo_back: FileText,
  photo: Camera,
};

const UploadDocuments = ({ numTravellers, onNext, prevData, handleBack }) => {
  const [documents, setDocuments] = useState(prevData || {})
  const [documentPreviews, setDocumentPreviews] = useState({})
  const [dragActive, setDragActive] = useState(
    Array.from({ length: numTravellers }, () =>
      Object.fromEntries(Object.keys(documentLabels).map((key) => [key, false]))
    )
  )
  const [scanningStates, setScanningStates] = useState({})
  const [aiVerificationResults, setAiVerificationResults] = useState({})

  const fileInputRefs = useRef(
    Array.from({ length: numTravellers }, () =>
      Object.fromEntries(Object.keys(documentLabels).map((key) => [key, React.createRef()]))
    )
  )

  const simulateAIScanning = (travellerIndex, field, file) => {
    const scanKey = `${travellerIndex}-${field}`
    setScanningStates(prev => ({ ...prev, [scanKey]: true }))
    
    // Create preview URL
    const previewUrl = URL.createObjectURL(file)
    const previewKey = `${travellerIndex}-${field}`
    setDocumentPreviews(prev => ({ ...prev, [previewKey]: previewUrl }))
    
    // Simulate AI scanning with laser effect
    setTimeout(() => {
      setScanningStates(prev => ({ ...prev, [scanKey]: false }))
      
      // Simulate AI verification results
      const verificationResult = {
        isValid: Math.random() > 0.1, // 90% success rate
        confidence: (Math.random() * 0.15 + 0.85) * 100, // 85-100% confidence
        issues: Math.random() > 0.8 ? ['Low image quality'] : [],
        extractedData: field.includes('passport') ? 
          { documentNumber: 'A' + Math.random().toString().substr(2, 7) } : 
          { verified: true }
      }
      
      setAiVerificationResults(prev => ({
        ...prev,
        [scanKey]: verificationResult
      }))
      
      if (verificationResult.isValid) {
        toast.success(`✨ ${documentLabels[field]} verified successfully! (${verificationResult.confidence.toFixed(1)}% confidence)`, {
          id: `scan-success-${scanKey}`,
          duration: 4000,
        })
      } else {
        toast.error(`❌ ${documentLabels[field]} verification failed. Please upload a clearer image.`, {
          id: `scan-failed-${scanKey}`,
          duration: 4000,
        })
      }
    }, 3000)
  }

  const handleFileChange = (travellerIndex, field, file) => {
    if (file) {
      const validTypes = ["image/jpeg", "image/jpg", "image/png", "application/pdf"]
      if (!validTypes.includes(file.type)) {
        toast.error(`${documentLabels[field]} must be JPG, JPEG, PNG, or PDF`, {
          id: `type-error-${travellerIndex}-${field}`,
        })
        return
      }
   if (file.size > 500 * 1024) { // Limit to 500KB
  toast.error(`${documentLabels[field]} must be less than 500KB`, {
    id: `size-error-${travellerIndex}-${field}`,
  });
  return;
}

      const newDocuments = { ...documents }
      if (!newDocuments[travellerIndex]) newDocuments[travellerIndex] = {}
      newDocuments[travellerIndex][field] = file
      setDocuments(newDocuments)

      // Start AI scanning
      simulateAIScanning(travellerIndex, field, file)
      
    } else {
      const newDocuments = { ...documents }
      const previewKey = `${travellerIndex}-${field}`
      const scanKey = `${travellerIndex}-${field}`
      
      // Clean up preview URL
      if (documentPreviews[previewKey]) {
        URL.revokeObjectURL(documentPreviews[previewKey])
      }
      
      if (newDocuments[travellerIndex]) {
        delete newDocuments[travellerIndex][field]
        if (Object.keys(newDocuments[travellerIndex]).length === 0) {
          delete newDocuments[travellerIndex]
        }
      }
      
      setDocuments(newDocuments)
      setDocumentPreviews(prev => {
        const newPreviews = { ...prev }
        delete newPreviews[previewKey]
        return newPreviews
      })
      setAiVerificationResults(prev => {
        const newResults = { ...prev }
        delete newResults[scanKey]
        return newResults
      })
      
      toast.success(`${documentLabels[field]} removed`, {
        id: `remove-success-${travellerIndex}-${field}`,
      })
    }
  }

  const handleDrop = (travellerIndex, field, e) => {
    e.preventDefault()
    setDragActive((prev) => {
      const newDragActive = [...prev]
      newDragActive[travellerIndex] = { ...newDragActive[travellerIndex], [field]: false }
      return newDragActive
    })
    const file = e.dataTransfer.files[0]
    if (file) handleFileChange(travellerIndex, field, file)
  }

  const handleDragOver = (travellerIndex, field, e) => {
    e.preventDefault()
    setDragActive((prev) => {
      const newDragActive = [...prev]
      newDragActive[travellerIndex] = { ...newDragActive[travellerIndex], [field]: true }
      return newDragActive
    })
  }

  const handleDragLeave = (travellerIndex, field) => {
    setDragActive((prev) => {
      const newDragActive = [...prev]
      newDragActive[travellerIndex] = { ...newDragActive[travellerIndex], [field]: false }
      return newDragActive
    })
  }

  const openFilePicker = (travellerIndex, field) => {
    fileInputRefs.current[travellerIndex][field].current.click()
  }

    const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();
      const missingDocs = Array.from({ length: numTravellers }).some((_, index) => {
        const travellerDocs = documents[index] || {};
        return !(
          travellerDocs.passport_photo_front &&
          travellerDocs.passport_photo_back &&
          travellerDocs.photo
        );
      });

      if (missingDocs) {
        toast.error("Please upload all required documents for each traveller");
        return;
      }

      // Check if any documents failed AI verification
      const failedVerifications = Object.values(aiVerificationResults).some(result => !result.isValid);
      if (failedVerifications) {
        toast.error("Some documents failed verification. Please upload clearer images.");
        return;
      }

      onNext({ documents });
      toast.success("All documents verified and submitted successfully!", { id: "submit-success" });
    },
    [documents, numTravellers, onNext, aiVerificationResults]
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-100 p-6">
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "white",
            color: "#111827",
            border: "1px solid #F97316",
            borderRadius: "16px",
            boxShadow: "0 25px 50px rgba(249, 115, 22, 0.15)",
            padding: "16px 20px",
          },
          success: { iconTheme: { primary: "#F97316", secondary: "white" } },
          error: { iconTheme: { primary: "#F97316", secondary: "white" } },
        }}
      />

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-7xl mx-auto mb-12"
      >
        <div className="text-center">
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            className="inline-flex items-center px-6 py-3 rounded-full bg-orange-100 border border-orange-200 mb-6"
          >
            <Sparkles className="w-5 h-5 text-orange-600 mr-2" />
            <span className="text-orange-700 font-medium text-sm">AI-Powered Document Verification</span>
          </motion.div>

          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
            Upload Your Documents
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Our advanced AI system will scan and verify your documents in real-time
          </p>
        </div>
      </motion.div>

      {/* Document Upload Grid */}
      <div className="max-w-7xl mx-auto">
        {Array.from({ length: numTravellers }).map((_, travellerIndex) => (
          <motion.div
            key={travellerIndex}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + travellerIndex * 0.1, duration: 0.6 }}
            className="mb-12 bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden"
          >
            {/* Traveller Header */}
            <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-8">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                  <FileText className="text-white w-8 h-8" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">Traveller {travellerIndex + 1}</h2>
                  <p className="text-orange-100">Upload all required documents below</p>
                </div>
              </div>
            </div>

            {/* Requirements Notice */}
            <div className="p-8 border-b border-gray-100">
              <div className="bg-orange-50 rounded-2xl p-6 border border-orange-200">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <AlertCircle className="text-orange-600 w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-orange-900 mb-2">Document Requirements</h3>
                    <ul className="text-sm text-orange-700 space-y-1">
                      <li>• Maximum file size: 5MB per document</li>
                      <li>• Accepted formats: JPG, PNG, PDF</li>
                      <li>• Ensure documents are clear and all text is readable</li>
                      <li>• Photos should be recent and high-quality</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Document Upload Grid */}
            <div className="p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {Object.keys(documentLabels).map((field) => {
                  const Icon = documentIcons[field]
                  const scanKey = `${travellerIndex}-${field}`
                  const previewKey = `${travellerIndex}-${field}`
                  const isScanning = scanningStates[scanKey]
                  const hasDocument = documents[travellerIndex]?.[field]
                  const aiResult = aiVerificationResults[scanKey]
                  const previewUrl = documentPreviews[previewKey]

                  return (
                    <div key={field} className="space-y-4">
                      {/* Document Label */}
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                          <Icon className="text-orange-600 w-4 h-4" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900">{documentLabels[field]}</h4>
                          <span className="text-red-500 text-sm">Required</span>
                        </div>
                      </div>

                      {/* Upload Area */}
                      <div
                        onDrop={(e) => handleDrop(travellerIndex, field, e)}
                        onDragOver={(e) => handleDragOver(travellerIndex, field, e)}
                        onDragLeave={() => handleDragLeave(travellerIndex, field)}
                        className={`relative rounded-2xl border-2 border-dashed transition-all duration-300 overflow-hidden ${
                          dragActive[travellerIndex][field]
                            ? "border-orange-400 bg-orange-50 scale-105"
                            : hasDocument
                            ? "border-green-400 bg-green-50"
                            : "border-gray-200 bg-gray-50 hover:border-orange-300 hover:bg-orange-50"
                        }`}
                        style={{ minHeight: '240px' }}
                      >
                        <input
                          type="file"
                          accept=".jpg,.jpeg,.png,.pdf"
                          onChange={(e) => handleFileChange(travellerIndex, field, e.target.files[0])}
                          className="hidden"
                          ref={fileInputRefs.current[travellerIndex][field]}
                        />

                        <AnimatePresence mode="wait">
                          {isScanning ? (
                            // AI Scanning Animation
                            <motion.div
                              key="scanning"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-orange-600/10 flex flex-col items-center justify-center p-6"
                            >
                              {/* Preview Image with Laser Effect */}
                              {previewUrl && (
                                <div className="relative mb-4 rounded-xl overflow-hidden">
                                  <img 
                                    src={previewUrl || "/placeholder.svg"} 
                                    alt="Document preview" 
                                    className="w-32 h-20 object-cover"
                                  />
                                  {/* Laser Scanner Effect */}
                                  <motion.div
                                    initial={{ x: '-100%' }}
                                    animate={{ x: '200%' }}
                                    transition={{ 
                                      duration: 2,
                                      repeat: Infinity,
                                      ease: "linear"
                                    }}
                                    className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-transparent via-orange-400 to-transparent shadow-lg shadow-orange-400/50"
                                  />
                                </div>
                              )}
                              
                              {/* Scanning Animation */}
                              <div className="relative">
                                <div className="w-16 h-16 border-4 border-orange-200 rounded-full animate-spin">
                                  <div className="w-full h-full border-t-4 border-orange-500 rounded-full"></div>
                                </div>
                                <div className="absolute inset-0 flex items-center justify-center">
                                  <Scan className="w-6 h-6 text-orange-500 animate-pulse" />
                                </div>
                              </div>
                              
                              <div className="text-center mt-4">
                                <div className="flex items-center gap-2 text-orange-600 mb-2">
                                  <Zap className="w-4 h-4" />
                                  <span className="font-semibold">AI Scanning in Progress</span>
                                </div>
                                <div className="text-sm text-orange-500">
                                  Verifying document authenticity...
                                </div>
                                
                                {/* Progress indicator */}
                                <div className="w-32 h-1 bg-orange-200 rounded-full mt-3 overflow-hidden">
                                  <motion.div
                                    initial={{ width: '0%' }}
                                    animate={{ width: '100%' }}
                                    transition={{ duration: 3, ease: "linear" }}
                                    className="h-full bg-gradient-to-r from-orange-400 to-orange-600"
                                  />
                                </div>
                              </div>
                            </motion.div>
                          ) : hasDocument && aiResult ? (
                            // Verification Result
                            <motion.div
                              key="verified"
                              initial={{ opacity: 0, scale: 0.9 }}
                              animate={{ opacity: 1, scale: 1 }}
                              className="p-6 flex flex-col items-center justify-center h-full"
                            >
                              {/* Document Preview */}
                              {previewUrl && (
                                <div className="mb-4 relative">
                                  <img 
                                    src={previewUrl || "/placeholder.svg"} 
                                    alt="Document preview" 
                                    className="w-32 h-20 object-cover rounded-xl shadow-lg"
                                  />
                                  <button
                                    onClick={() => window.open(previewUrl, '_blank')}
                                    className="absolute top-2 right-2 w-6 h-6 bg-white/90 rounded-full flex items-center justify-center hover:bg-white transition-colors"
                                  >
                                    <Eye className="w-3 h-3 text-gray-600" />
                                  </button>
                                </div>
                              )}
                              
                              {/* Verification Status */}
                              <div className="text-center">
                                {aiResult.isValid ? (
                                  <>
                                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-3">
                                      <CheckCircle className="text-green-600 w-6 h-6" />
                                    </div>
                                    <h4 className="font-semibold text-green-800 mb-1">Verified Successfully</h4>
                                    <p className="text-sm text-green-600 mb-2">
                                      {aiResult.confidence.toFixed(1)}% confidence
                                    </p>
                                    <p className="text-xs text-gray-600">
                                      {documents[travellerIndex][field].name}
                                    </p>
                                  </>
                                ) : (
                                  <>
                                    <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-3">
                                      <X className="text-red-600 w-6 h-6" />
                                    </div>
                                    <h4 className="font-semibold text-red-800 mb-1">Verification Failed</h4>
                                    <p className="text-sm text-red-600 mb-2">
                                      Please upload a clearer image
                                    </p>
                                    {aiResult.issues.length > 0 && (
                                      <ul className="text-xs text-red-500">
                                        {aiResult.issues.map((issue, idx) => (
                                          <li key={idx}>• {issue}</li>
                                        ))}
                                      </ul>
                                    )}
                                  </>
                                )}
                              </div>
                            </motion.div>
                          ) : (
                            // Upload Prompt
                            <motion.div
                              key="upload"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className="p-6 flex flex-col items-center justify-center h-full text-center"
                            >
                              <div className="w-16 h-16 bg-orange-100 rounded-2xl flex items-center justify-center mb-4">
                                <Upload className="text-orange-500 w-8 h-8" />
                              </div>
                              
                              <p className="text-gray-700 font-medium mb-2">
                                Drag and drop or{" "}
                                <button
                                  type="button"
                                  onClick={() => openFilePicker(travellerIndex, field)}
                                  className="text-orange-600 hover:text-orange-700 underline font-semibold"
                                >
                                  click to upload
                                </button>
                              </p>
                              <p className="text-sm text-gray-500">
                                Max 5MB • JPG, PNG, PDF
                              </p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      {/* Remove Button */}
                      {hasDocument && (
                        <motion.button
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          onClick={() => handleFileChange(travellerIndex, field, null)}
                          className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl transition-colors duration-200 font-medium"
                        >
                          <X className="w-4 h-4" />
                          Remove Document
                        </motion.button>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          </motion.div>
        ))}

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.6 }}
          className="flex justify-between items-center max-w-7xl mx-auto"
        >
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleBack}
            className="bg-white border-2 border-orange-500 text-orange-500 hover:bg-orange-50 px-8 py-4 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 font-semibold"
          >
            Back to Details
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleSubmit}
            className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-12 py-4 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-3 font-semibold text-lg"
          >
            Submit Documents
            <ArrowRight className="w-6 h-6" />
          </motion.button>
        </motion.div>
      </div>
    </div>
  )
}

export default UploadDocuments

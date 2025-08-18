import React, { useState, useRef, useCallback } from "react";
import { Toaster, toast } from "react-hot-toast";
import { motion } from "framer-motion";
import { Upload, X, ArrowRight } from "lucide-react";

const documentLabels = {
  passport_photo_front: "Passport Photo (Front)",
  passport_photo_back: "Passport Photo (Back)",
  aadhar_card_front: "Aadhar Card (Front)",
  aadhar_card_back: "Aadhar Card (Back)",
  photo: "Personal Photo", // Added personal photo
};

const UploadDocuments = ({ numTravellers, onNext, prevData, handleBack }) => {
  const [documents, setDocuments] = useState(prevData || {});
  const [dragActive, setDragActive] = useState(
    Array.from({ length: numTravellers }, () =>
      Object.fromEntries(Object.keys(documentLabels).map((key) => [key, false]))
    )
  );

  const fileInputRefs = useRef(
    Array.from({ length: numTravellers }, () =>
      Object.fromEntries(Object.keys(documentLabels).map((key) => [key, React.createRef()]))
    )
  );

  const handleFileChange = (travellerIndex, field, file) => {
    if (file) {
      const validTypes = ["image/jpeg", "image/jpg", "image/png", "application/pdf"];
      if (!validTypes.includes(file.type)) {
        toast.error(`${documentLabels[field]} must be JPG, JPEG, PNG, or PDF`, {
          id: `type-error-${travellerIndex}-${field}`,
        });
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
        toast.error(`${documentLabels[field]} for Traveller ${travellerIndex + 1} must be less than 2MB`, {
          id: `size-error-${travellerIndex}-${field}`,
        });
        return;
      }
      console.log(`Uploading ${documentLabels[field]} for Traveller ${travellerIndex + 1}:`, {
        name: file.name,
        size: file.size,
        type: file.type,
      });
      const newDocuments = { ...documents };
      if (!newDocuments[travellerIndex]) newDocuments[travellerIndex] = {};
      newDocuments[travellerIndex][field] = file;
      setDocuments(newDocuments);
      toast.success(`${documentLabels[field]} for Traveller ${travellerIndex + 1} uploaded`, {
        id: `upload-success-${travellerIndex}-${field}`,
      });
    } else {
      const newDocuments = { ...documents };
      if (newDocuments[travellerIndex]) {
        delete newDocuments[travellerIndex][field];
        if (Object.keys(newDocuments[travellerIndex]).length === 0) {
          delete newDocuments[travellerIndex];
        }
      }
      setDocuments(newDocuments);
      toast.success(`${documentLabels[field]} for Traveller ${travellerIndex + 1} removed`, {
        id: `remove-success-${travellerIndex}-${field}`,
      });
    }
  };

  const handleDrop = (travellerIndex, field, e) => {
    e.preventDefault();
    setDragActive((prev) => {
      const newDragActive = [...prev];
      newDragActive[travellerIndex] = { ...newDragActive[travellerIndex], [field]: false };
      return newDragActive;
    });
    const file = e.dataTransfer.files[0];
    if (file) handleFileChange(travellerIndex, field, file);
  };

  const handleDragOver = (travellerIndex, field, e) => {
    e.preventDefault();
    setDragActive((prev) => {
      const newDragActive = [...prev];
      newDragActive[travellerIndex] = { ...newDragActive[travellerIndex], [field]: true };
      return newDragActive;
    });
  };

  const handleDragLeave = (travellerIndex, field) => {
    setDragActive((prev) => {
      const newDragActive = [...prev];
      newDragActive[travellerIndex] = { ...newDragActive[travellerIndex], [field]: false };
      return newDragActive;
    });
  };

  const openFilePicker = (travellerIndex, field) => {
    fileInputRefs.current[travellerIndex][field].current.click();
  };

  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();
      const missingDocs = Array.from({ length: numTravellers }).some((_, index) => {
        const travellerDocs = documents[index] || {};
        return !(
          travellerDocs.passport_photo_front &&
          travellerDocs.passport_photo_back &&
          travellerDocs.aadhar_card_front &&
          travellerDocs.aadhar_card_back &&
          travellerDocs.photo // Added photo to required documents
        );
      });
      if (missingDocs) {
        toast.error("Please upload all required documents for each traveller (Passport front/back, Aadhar front/back, and Personal Photo).");
        return;
      }
      console.log("Submitting documents:", documents);
      onNext({ documents });
      toast.success("Documents submitted successfully!", { id: "submit-success" });
    },
    [documents, numTravellers, onNext]
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="max-w-full mx-auto bg-orange-50 p-6"
    >
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "white",
            color: "#111827",
            border: "1px solid #F97316",
          },
          success: { iconTheme: { primary: "#F97316", secondary: "white" } },
          error: { iconTheme: { primary: "#F97316", secondary: "white" } },
        }}
      />
      <motion.h3
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.6 }}
        className="text-2xl font-bold text-gray-900 mb-6"
      >
        Step 4: Upload Documents
      </motion.h3>
      {Array.from({ length: numTravellers }).map((_, travellerIndex) => (
        <motion.div
          key={travellerIndex}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 + travellerIndex * 0.1, duration: 0.6 }}
          className="mb-8 bg-white rounded-xl shadow-md border border-orange-200 p-6"
        >
          <h4 className="text-lg font-semibold text-gray-900 mb-4">
            Traveller {travellerIndex + 1}
          </h4>
          <div className="mb-4">
            <p className="text-gray-700 mb-1">Upload passport, Aadhar photos, and personal photo</p>
            <p className="text-sm text-gray-500">Each file must be less than 2MB (JPG, JPEG, PNG, PDF)</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {Object.keys(documentLabels).map((field) => (
              <div key={field} className="space-y-2">
                <label className="block text-sm font-semibold text-gray-900">
                  {documentLabels[field]} <span className="text-red-500">*</span>
                </label>
                <div
                  onDrop={(e) => handleDrop(travellerIndex, field, e)}
                  onDragOver={(e) => handleDragOver(travellerIndex, field, e)}
                  onDragLeave={() => handleDragLeave(travellerIndex, field)}
                  className={`p-4 border-2 border-dashed rounded-lg transition-colors duration-200 ${
                    dragActive[travellerIndex][field]
                      ? "border-orange-500 bg-orange-100"
                      : "border-orange-200 bg-white"
                  }`}
                >
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.pdf"
                    onChange={(e) => handleFileChange(travellerIndex, field, e.target.files[0])}
                    className="hidden"
                    ref={fileInputRefs.current[travellerIndex][field]}
                  />
                  <div className="text-center">
                    {documents[travellerIndex]?.[field] ? (
                      <div className="flex flex-col items-center space-y-2">
                        <span className="text-sm text-gray-600 truncate max-w-xs">
                          {documents[travellerIndex][field].name}
                        </span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center space-y-2">
                        <Upload className="h-8 w-8 text-orange-500" />
                        <p className="text-sm text-gray-400">
                          Drag and drop or{" "}
                          <span
                            onClick={() => openFilePicker(travellerIndex, field)}
                            className="text-orange-600 hover:underline cursor-pointer"
                          >
                            click to upload
                          </span>
                          {" (Max 2MB)"}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
                {documents[travellerIndex]?.[field] && (
                  <button
                    onClick={() => handleFileChange(travellerIndex, field, null)}
                    className="text-orange-600 hover:text-orange-800 hover:underline text-sm flex items-center gap-1"
                  >
                    <X size={14} /> Remove
                  </button>
                )}
              </div>
            ))}
          </div>
        </motion.div>
      ))}
      <div className="flex justify-end gap-4 mt-8">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleBack}
          className="bg-white border-2 border-orange-500 text-orange-500 hover:bg-orange-50 px-6 py-2 rounded-lg shadow-md hover:shadow-lg transition-all duration-300"
        >
          Back
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleSubmit}
          className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-8 py-3 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 flex items-center gap-2"
        >
          Next <ArrowRight size={18} />
        </motion.button>
      </div>
    </motion.div>
  );
};

export default UploadDocuments;
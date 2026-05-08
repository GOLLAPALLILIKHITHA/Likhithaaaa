import React, { useState, useRef } from 'react';
import { X, Upload, FileText, CreditCard, User, Building } from 'lucide-react';
import axios from 'axios';

interface Owner {
  id: number;
  title: string;
  contactPerson: string;
  contactPhone: string;
  contactEmail: string;
  whatsappNumber: string;
  businessName: string;
  businessAddress: string;
  ownerDocuments: string[];
  thalukaDocuments: string[];
  agreementDocument: string;
  commissionPercentage: number;
  ownerBankDetails: any;
  ownerAadhaar: string;
  ownerPan: string;
  seller: {
    name: string;
    email: string;
    phone: string;
  };
}

interface OwnerEditModalProps {
  owner: Owner;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: () => void;
}

const OwnerEditModal: React.FC<OwnerEditModalProps> = ({ owner, isOpen, onClose, onUpdate }) => {
  const [formData, setFormData] = useState({
    contactPerson: owner.contactPerson || '',
    contactPhone: owner.contactPhone || '',
    contactEmail: owner.contactEmail || '',
    whatsappNumber: owner.whatsappNumber || '',
    businessName: owner.businessName || '',
    businessAddress: owner.businessAddress || '',
    commissionPercentage: owner.commissionPercentage || 10,
    ownerAadhaar: owner.ownerAadhaar || '',
    ownerPan: owner.ownerPan || '',
    ownerBankDetails: owner.ownerBankDetails || {
      accountNumber: '',
      ifscCode: '',
      bankName: '',
      accountHolderName: '',
      branchName: ''
    }
  });

  const [files, setFiles] = useState({
    ownerDocuments: [] as File[],
    thalukaDocuments: [] as File[],
    agreementDocument: null as File | null
  });

  const [uploading, setUploading] = useState(false);
  const ownerDocsRef = useRef<HTMLInputElement>(null);
  const thalukaDocsRef = useRef<HTMLInputElement>(null);
  const agreementRef = useRef<HTMLInputElement>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (name.startsWith('bank.')) {
      const bankField = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        ownerBankDetails: {
          ...prev.ownerBankDetails,
          [bankField]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: string) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (type === 'agreementDocument') {
      setFiles(prev => ({ ...prev, agreementDocument: selectedFiles[0] || null }));
    } else {
      setFiles(prev => ({ ...prev, [type]: selectedFiles }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);

    try {
      const token = localStorage.getItem('adminToken');
      const formDataToSend = new FormData();

      // Add form fields
      Object.entries(formData).forEach(([key, value]) => {
        if (key === 'ownerBankDetails') {
          formDataToSend.append(key, JSON.stringify(value));
        } else {
          formDataToSend.append(key, value.toString());
        }
      });

      // Add files
      files.ownerDocuments.forEach(file => {
        formDataToSend.append('ownerDocuments', file);
      });

      files.thalukaDocuments.forEach(file => {
        formDataToSend.append('thalukaDocuments', file);
      });

      if (files.agreementDocument) {
        formDataToSend.append('agreementDocument', files.agreementDocument);
      }

      await axios.put(`/api/admin/owners/${owner.id}`, formDataToSend, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });

      alert('Owner details updated successfully!');
      onUpdate();
      onClose();
    } catch (error) {
      console.error('Error updating owner:', error);
      alert('Error updating owner details');
    } finally {
      setUploading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-10 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-gray-900">Edit Owner Details - {owner.title}</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Contact Information */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="flex items-center text-lg font-semibold text-gray-900 mb-4">
              <User className="h-5 w-5 mr-2" />
              Contact Information
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contact Person</label>
                <input
                  type="text"
                  name="contactPerson"
                  value={formData.contactPerson}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Contact person name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contact Phone</label>
                <input
                  type="tel"
                  name="contactPhone"
                  value={formData.contactPhone}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Contact phone number"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contact Email</label>
                <input
                  type="email"
                  name="contactEmail"
                  value={formData.contactEmail}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Contact email address"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">WhatsApp Number</label>
                <input
                  type="tel"
                  name="whatsappNumber"
                  value={formData.whatsappNumber}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="WhatsApp number"
                />
              </div>
            </div>
          </div>

          {/* Business Information */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="flex items-center text-lg font-semibold text-gray-900 mb-4">
              <Building className="h-5 w-5 mr-2" />
              Business Information
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Business Name</label>
                <input
                  type="text"
                  name="businessName"
                  value={formData.businessName}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Business name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Commission Percentage</label>
                <input
                  type="number"
                  name="commissionPercentage"
                  value={formData.commissionPercentage}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Commission percentage"
                  min="0"
                  max="100"
                  step="0.1"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Business Address</label>
                <textarea
                  name="businessAddress"
                  value={formData.businessAddress}
                  onChange={handleInputChange}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Complete business address"
                />
              </div>
            </div>
          </div>

          {/* Owner Identity */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="flex items-center text-lg font-semibold text-gray-900 mb-4">
              <FileText className="h-5 w-5 mr-2" />
              Owner Identity
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Aadhaar Number</label>
                <input
                  type="text"
                  name="ownerAadhaar"
                  value={formData.ownerAadhaar}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="12-digit Aadhaar number"
                  maxLength={12}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">PAN Number</label>
                <input
                  type="text"
                  name="ownerPan"
                  value={formData.ownerPan}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="PAN number"
                  maxLength={10}
                />
              </div>
            </div>
          </div>

          {/* Bank Details */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="flex items-center text-lg font-semibold text-gray-900 mb-4">
              <CreditCard className="h-5 w-5 mr-2" />
              Bank Details
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Account Holder Name</label>
                <input
                  type="text"
                  name="bank.accountHolderName"
                  value={formData.ownerBankDetails.accountHolderName}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Account holder name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Account Number</label>
                <input
                  type="text"
                  name="bank.accountNumber"
                  value={formData.ownerBankDetails.accountNumber}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Bank account number"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">IFSC Code</label>
                <input
                  type="text"
                  name="bank.ifscCode"
                  value={formData.ownerBankDetails.ifscCode}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="IFSC code"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Bank Name</label>
                <input
                  type="text"
                  name="bank.bankName"
                  value={formData.ownerBankDetails.bankName}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Bank name"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Branch Name</label>
                <input
                  type="text"
                  name="bank.branchName"
                  value={formData.ownerBankDetails.branchName}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Branch name"
                />
              </div>
            </div>
          </div>

          {/* Document Uploads */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="flex items-center text-lg font-semibold text-gray-900 mb-4">
              <Upload className="h-5 w-5 mr-2" />
              Document Uploads
            </h4>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Owner Documents ({owner.ownerDocuments?.length || 0} existing)
                </label>
                <input
                  ref={ownerDocsRef}
                  type="file"
                  multiple
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => handleFileChange(e, 'ownerDocuments')}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => ownerDocsRef.current?.click()}
                  className="w-full px-4 py-2 border-2 border-dashed border-gray-300 rounded-md text-gray-600 hover:border-blue-500 hover:text-blue-500"
                >
                  <Upload className="h-5 w-5 mx-auto mb-2" />
                  Upload Owner Documents (ID, Address Proof, etc.)
                </button>
                {files.ownerDocuments.length > 0 && (
                  <p className="text-sm text-green-600 mt-1">
                    {files.ownerDocuments.length} new files selected
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Thaluka Documents ({owner.thalukaDocuments?.length || 0} existing)
                </label>
                <input
                  ref={thalukaDocsRef}
                  type="file"
                  multiple
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => handleFileChange(e, 'thalukaDocuments')}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => thalukaDocsRef.current?.click()}
                  className="w-full px-4 py-2 border-2 border-dashed border-gray-300 rounded-md text-gray-600 hover:border-blue-500 hover:text-blue-500"
                >
                  <Upload className="h-5 w-5 mx-auto mb-2" />
                  Upload Thaluka Documents (Property Papers)
                </button>
                {files.thalukaDocuments.length > 0 && (
                  <p className="text-sm text-green-600 mt-1">
                    {files.thalukaDocuments.length} new files selected
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Agreement Document {owner.agreementDocument && '(existing)'}
                </label>
                <input
                  ref={agreementRef}
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => handleFileChange(e, 'agreementDocument')}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => agreementRef.current?.click()}
                  className="w-full px-4 py-2 border-2 border-dashed border-gray-300 rounded-md text-gray-600 hover:border-blue-500 hover:text-blue-500"
                >
                  <Upload className="h-5 w-5 mx-auto mb-2" />
                  Upload Agreement Document
                </button>
                {files.agreementDocument && (
                  <p className="text-sm text-green-600 mt-1">
                    New agreement file selected: {files.agreementDocument.name}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-4 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploading}
              className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {uploading ? 'Updating...' : 'Update Owner Details'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OwnerEditModal;
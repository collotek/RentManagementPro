import React from 'react';
import { CheckCircleIcon, ShieldCheckIcon, ClockIcon } from '@heroicons/react/24/outline';

interface SignatureVerificationProps {
  signatureRecord: any;
  document: any;
}

const SignatureVerification: React.FC<SignatureVerificationProps> = ({ signatureRecord, document }) => {
  if (!signatureRecord) return null;

  return (
    <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
      <div className="flex items-start space-x-3">
        <CheckCircleIcon className="h-6 w-6 text-green-600 mt-0.5" />
        <div className="flex-1">
          <h4 className="text-sm font-medium text-green-900 mb-2">
            Document Signed & Verified
          </h4>
          
          <div className="space-y-2 text-xs text-green-800">
            <div className="flex justify-between">
              <span className="font-medium">Signer:</span>
              <span>{signatureRecord.signerName}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Email:</span>
              <span>{signatureRecord.signerEmail}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Signed:</span>
              <span>{new Date(signatureRecord.signedAt).toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Verification ID:</span>
              <span className="font-mono text-xs">{signatureRecord.verificationHash}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Status:</span>
              <span className="flex items-center">
                <ShieldCheckIcon className="h-4 w-4 mr-1" />
                Verified
              </span>
            </div>
          </div>
          
          {document.signatureVerification && (
            <div className="mt-3 pt-3 border-t border-green-200">
              <div className="text-xs text-green-700">
                <div className="flex justify-between">
                  <span className="font-medium">Verification Method:</span>
                  <span>{document.signatureVerification.verificationMethod}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Verified At:</span>
                  <span>{new Date(document.signatureVerification.verifiedAt).toLocaleString()}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SignatureVerification;

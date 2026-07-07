import React from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import useConfiguratorStore from '@/lib/store';

const ConfirmationModal: React.FC = () => {
  const { modal, hideModal } = useConfiguratorStore();
  
  const handleConfirm = () => {
    if (modal.onConfirm) {
      modal.onConfirm();
    }
    hideModal(); // Hide the modal after confirming
  };
  
  // Determine button text based on modal title
  const getConfirmButtonText = () => {
    if (modal.title.toLowerCase().includes('delete')) {
      return 'Delete Anyway';
    } else if (modal.title.toLowerCase().includes('update')) {
      return 'Confirm Save';
    } else {
      return 'Confirm';
    }
  };
  
  // Determine button variant based on modal title
  const getConfirmButtonVariant = () => {
    if (modal.title.toLowerCase().includes('delete')) {
      return 'destructive';
    } else if (modal.title.toLowerCase().includes('update')) {
      return 'default';
    } else {
      return 'default';
    }
  };
  
  return (
    <Dialog open={modal.isOpen} onOpenChange={(open) => !open && hideModal()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{modal.title}</DialogTitle>
          <DialogDescription>{modal.message}</DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex justify-end space-x-3 mt-4">
          <Button variant="outline" onClick={hideModal}>
            Cancel
          </Button>
          <Button 
            variant={getConfirmButtonVariant() as "default" | "destructive"} 
            onClick={handleConfirm}
          >
            {getConfirmButtonText()}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ConfirmationModal;

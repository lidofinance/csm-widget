import { useModal } from 'providers/modal-provider';
import { ParametersModal } from './parameters-modal';

export const useParametersModal = () => useModal(ParametersModal);

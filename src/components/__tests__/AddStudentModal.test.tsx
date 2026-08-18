import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import AddStudentModal from '../AddStudentModal';
import { studentService } from '@/services/studentService';

// No need to mock studentService for this component since it uses props

describe('AddStudentModal', () => {
    const mockOnClose = vi.fn();
    const mockOnSuccess = vi.fn();

    beforeEach(() => {
        vi.resetAllMocks();
    });

    it('should render correctly when open', () => {
        render(<AddStudentModal isOpen={true} onClose={mockOnClose} onSuccess={mockOnSuccess} />);
        
        expect(screen.getByText('Add/Update Student')).toBeInTheDocument();
        expect(screen.getByLabelText(/^Name/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Email/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Roll Number/i)).toBeInTheDocument();
    });

    it('should not render when closed', () => {
        render(<AddStudentModal isOpen={false} onClose={mockOnClose} onSuccess={mockOnSuccess} />);
        
        expect(screen.queryByText('Add New Student')).not.toBeInTheDocument();
    });

    it('should call onClose when cancel is clicked', () => {
        render(<AddStudentModal isOpen={true} onClose={mockOnClose} onSuccess={mockOnSuccess} />);
        
        fireEvent.click(screen.getByText('Cancel'));
        expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it('should successfully submit form and call onSubmit', async () => {
        const mockOnSubmit = vi.fn();

        render(<AddStudentModal isOpen={true} onClose={mockOnClose} onSubmit={mockOnSubmit} isSubmitting={false} />);
        
        fireEvent.change(screen.getByLabelText(/^Name/i), { target: { value: 'Test Student' } });
        fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: 'test@iiits.in' } });
        fireEvent.change(screen.getByLabelText(/Roll Number/i), { target: { value: 'S1234567890' } });

        fireEvent.click(screen.getByRole('button', { name: /save student/i }));

        await waitFor(() => {
            expect(mockOnSubmit).toHaveBeenCalledWith(expect.objectContaining({
                name: 'Test Student',
                email: 'test@iiits.in',
                rollNumber: 'S1234567890'
            }));
        });
    });

    it('should display error message on failure', async () => {
        const { rerender } = render(<AddStudentModal isOpen={true} onClose={mockOnClose} onSubmit={vi.fn()} isSubmitting={false} submitError="" />);
        rerender(<AddStudentModal isOpen={true} onClose={mockOnClose} onSubmit={vi.fn()} isSubmitting={false} submitError="Validation failed" />);
        
        expect(await screen.findByText('Validation failed')).toBeInTheDocument();
    });
});

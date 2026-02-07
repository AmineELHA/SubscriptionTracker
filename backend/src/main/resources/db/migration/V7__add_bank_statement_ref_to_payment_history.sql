-- Add reference to bank statement in payment history
ALTER TABLE payment_history 
ADD COLUMN bank_statement_id UUID REFERENCES bank_statements(id) ON DELETE SET NULL;

-- Create index for faster lookups
CREATE INDEX idx_payment_history_bank_statement ON payment_history(bank_statement_id);

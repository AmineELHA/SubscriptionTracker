-- Create bank_statements table for storing uploaded bank statement images
CREATE TABLE bank_statements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_type VARCHAR(50) NOT NULL,
    file_size BIGINT NOT NULL,
    file_data BYTEA NOT NULL,
    processing_status VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK (
        processing_status IN ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED')
    ),
    extracted_data JSONB,
    subscriptions_found INT DEFAULT 0,
    subscriptions_created INT DEFAULT 0,
    subscriptions_matched INT DEFAULT 0,
    error_message TEXT,
    uploaded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    processed_at TIMESTAMP
);

-- Create indexes for faster lookups
CREATE INDEX idx_bank_statements_user_id ON bank_statements(user_id);
CREATE INDEX idx_bank_statements_status ON bank_statements(processing_status);
CREATE INDEX idx_bank_statements_uploaded_at ON bank_statements(uploaded_at DESC);
CREATE INDEX idx_bank_statements_extracted_data ON bank_statements USING GIN (extracted_data);

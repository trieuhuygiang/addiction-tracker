-- Migration: Tạo bảng công pháp
CREATE TABLE IF NOT EXISTS cong_phap (
    id SERIAL PRIMARY KEY,
    ten VARCHAR(200) NOT NULL,
    mo_ta TEXT,
    noi_dung TEXT,
    cap_do VARCHAR(50) DEFAULT 'Nhập môn',
    loai VARCHAR(100) DEFAULT 'Tổng hợp',
    thu_tu INTEGER DEFAULT 0,
    created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for ordering
CREATE INDEX IF NOT EXISTS idx_cong_phap_thu_tu ON cong_phap(thu_tu ASC);

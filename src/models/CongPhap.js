const { query } = require('../config/db');

class CongPhap {
    static async findAll() {
        const result = await query(
            'SELECT * FROM cong_phap ORDER BY thu_tu ASC, id ASC'
        );
        return result.rows;
    }

    static async findById(id) {
        const result = await query(
            'SELECT * FROM cong_phap WHERE id = $1',
            [id]
        );
        return result.rows[0] || null;
    }

    static async create({ ten, mo_ta, noi_dung, cap_do, loai, thu_tu, created_by }) {
        const result = await query(
            `INSERT INTO cong_phap (ten, mo_ta, noi_dung, cap_do, loai, thu_tu, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
            [ten, mo_ta || null, noi_dung || null, cap_do || 'Nhập môn', loai || 'Tổng hợp', thu_tu || 0, created_by]
        );
        return result.rows[0];
    }

    static async update(id, { ten, mo_ta, noi_dung, cap_do, loai, thu_tu }) {
        const result = await query(
            `UPDATE cong_phap SET ten=$1, mo_ta=$2, noi_dung=$3, cap_do=$4, loai=$5, thu_tu=$6, updated_at=NOW()
       WHERE id=$7
       RETURNING *`,
            [ten, mo_ta || null, noi_dung || null, cap_do || 'Nhập môn', loai || 'Tổng hợp', thu_tu || 0, id]
        );
        return result.rows[0] || null;
    }

    static async delete(id) {
        await query('DELETE FROM cong_phap WHERE id = $1', [id]);
    }
}

module.exports = CongPhap;

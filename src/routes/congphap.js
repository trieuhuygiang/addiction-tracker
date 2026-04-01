const express = require('express');
const router = express.Router();
const { requireLogin, requireAdmin } = require('../middleware/auth');
const CongPhap = require('../models/CongPhap');

// Danh sách công pháp (tất cả người dùng đã đăng nhập)
router.get('/cong-phap', requireLogin, async (req, res) => {
    try {
        const list = await CongPhap.findAll();
        res.render('congphap', {
            title: 'Công Pháp',
            list,
            success: req.query.success ? decodeURIComponent(req.query.success) : null,
            error: req.query.error ? decodeURIComponent(req.query.error) : null
        });
    } catch (err) {
        console.error('Công pháp list error:', err);
        res.render('congphap', {
            title: 'Công Pháp',
            list: [],
            success: null,
            error: 'Không thể tải danh sách công pháp'
        });
    }
});

// Thêm công pháp mới (admin)
router.post('/cong-phap/create', requireAdmin, async (req, res) => {
    try {
        const { ten, mo_ta, noi_dung, loai, thu_tu } = req.body;
        if (!ten || !ten.trim()) {
            return res.redirect('/cong-phap?error=' + encodeURIComponent('Tên công pháp không được để trống'));
        }
        await CongPhap.create({
            ten: ten.trim(),
            mo_ta: mo_ta ? mo_ta.trim() : null,
            noi_dung: noi_dung ? noi_dung.trim() : null,
            loai: loai || 'Tổng hợp',
            thu_tu: parseInt(thu_tu) || 0,
            created_by: req.session.userId
        });
        res.redirect('/cong-phap?success=' + encodeURIComponent('Đã thêm công pháp thành công'));
    } catch (err) {
        console.error('Tạo công pháp error:', err);
        res.redirect('/cong-phap?error=' + encodeURIComponent('Không thể thêm công pháp'));
    }
});

// Cập nhật công pháp (admin)
router.post('/cong-phap/:id/edit', requireAdmin, async (req, res) => {
    try {
        const { ten, mo_ta, noi_dung, loai, thu_tu } = req.body;
        if (!ten || !ten.trim()) {
            return res.redirect('/cong-phap?error=' + encodeURIComponent('Tên công pháp không được để trống'));
        }
        const updated = await CongPhap.update(req.params.id, {
            ten: ten.trim(),
            mo_ta: mo_ta ? mo_ta.trim() : null,
            noi_dung: noi_dung ? noi_dung.trim() : null,
            loai: loai || 'Tổng hợp',
            thu_tu: parseInt(thu_tu) || 0
        });
        if (!updated) {
            return res.redirect('/cong-phap?error=' + encodeURIComponent('Không tìm thấy công pháp'));
        }
        res.redirect('/cong-phap?success=' + encodeURIComponent('Đã cập nhật công pháp thành công'));
    } catch (err) {
        console.error('Cập nhật công pháp error:', err);
        res.redirect('/cong-phap?error=' + encodeURIComponent('Không thể cập nhật công pháp'));
    }
});

// Xoá công pháp (admin)
router.post('/cong-phap/:id/delete', requireAdmin, async (req, res) => {
    try {
        await CongPhap.delete(req.params.id);
        res.redirect('/cong-phap?success=' + encodeURIComponent('Đã xoá công pháp'));
    } catch (err) {
        console.error('Xoá công pháp error:', err);
        res.redirect('/cong-phap?error=' + encodeURIComponent('Không thể xoá công pháp'));
    }
});

module.exports = router;

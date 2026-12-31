// Bảng "Biên lợi nhuận phải đạt" (chỉ TikTok) — CHỈ để tham chiếu, không ảnh hưởng bảng phí hay cách tính lãi.
// Mỗi mức: { den, khong_qc, co_qc }. Mốc dưới của mức = mốc "den" của mức trước (mức đầu từ 0), nên các
// khoảng giá luôn nối nhau, không hở, không chồng. Mức cuối: den = null ("trở lên").
// Tại đúng mốc: giá < den thuộc mức này, giá = den thuộc mức sau.
import { tyLePhi, phiCoDinh } from './cong-thuc.js';

export const BIEN_MAC_DINH = [
  { den: 50000, khong_qc: 22.5, co_qc: 22.5 },
  { den: 150000, khong_qc: 20.5, co_qc: 20.5 },
  { den: 300000, khong_qc: 16.5, co_qc: 16.5 },
  { den: null, khong_qc: 15.5, co_qc: 15.5 },
];

const laSo = (x) => typeof x === 'number' && Number.isFinite(x);
const banSao = (ds) => ds.map((m) => ({ den: m.den, khong_qc: m.khong_qc, co_qc: m.co_qc }));

/** Bản ghi sheet BIEN_LOI_NHUAN ({ thu_tu, den, khong_qc, co_qc }) → danh sách mức. Trống / hỏng → mặc định. */
export function tuBanGhi(dsBanGhi) {
  const ds = [...(dsBanGhi || [])]
    .filter((b) => b && laSo(b.thu_tu))
    .sort((a, b) => a.thu_tu - b.thu_tu)
    .map((b) => ({ den: laSo(b.den) ? b.den : null, khong_qc: b.khong_qc ?? null, co_qc: b.co_qc ?? null }));
  if (!ds.length) return banSao(BIEN_MAC_DINH);
  ds[ds.length - 1].den = null;
  return loiBien(ds).length ? banSao(BIEN_MAC_DINH) : ds;
}

/** Danh sách mức → bản ghi để lưu (thu_tu từ 1). */
export function sangBanGhi(ds) {
  return ds.map((m, i) => ({ thu_tu: i + 1, den: i === ds.length - 1 ? null : m.den, khong_qc: m.khong_qc, co_qc: m.co_qc }));
}

/** Mốc dưới (đ) của mức i. */
export const tuCua = (ds, i) => (i === 0 ? 0 : ds[i - 1].den);

/**
 * Lỗi nhập liệu: [{ i, truong: 'den'|'khong_qc'|'co_qc', loi }]. Rỗng = hợp lệ.
 * Mốc phải là số > 0 và tăng dần; % là số 0 ≤ x < 100.
 */
export function loiBien(ds) {
  const loi = [];
  if (!Array.isArray(ds) || !ds.length) return [{ i: 0, truong: 'den', loi: 'Phải có ít nhất 1 mức' }];
  ds.forEach((m, i) => {
    const cuoi = i === ds.length - 1;
    if (!cuoi) {
      if (!laSo(m.den) || m.den <= 0) loi.push({ i, truong: 'den', loi: 'Mốc giá phải là số lớn hơn 0' });
      else if (i > 0 && laSo(ds[i - 1].den) && m.den <= ds[i - 1].den) loi.push({ i, truong: 'den', loi: 'Mốc phải lớn hơn mốc của mức trước' });
    }
    for (const t of ['khong_qc', 'co_qc']) {
      if (!laSo(m[t])) loi.push({ i, truong: t, loi: 'Không phải số' });
      else if (m[t] < 0 || m[t] >= 100) loi.push({ i, truong: t, loi: 'Phải từ 0 đến dưới 100%' });
    }
  });
  return loi;
}

/** % phải đạt (dạng 0,225) tại giá `gia`, theo kịch bản 'qc' | 'khongqc'. */
export function bienTaiGia(ds, gia, kichBan) {
  const i = ds.findIndex((m, k) => k === ds.length - 1 || gia < m.den);
  return ds[i][kichBan === 'qc' ? 'co_qc' : 'khong_qc'] / 100;
}

/**
 * Giá bán tối thiểu để đạt biên của bảng, theo kịch bản 'qc' (phí có QC + % cột CÓ QC) hoặc 'khongqc'.
 * Với mỗi mức: P = (Giá vốn + phí cố định) ÷ (1 − tổng % phí − % biên của mức). Lấy max(P, mốc dưới) nếu
 * còn nằm dưới mốc trên của mức (lãi % tăng theo giá nên giá đó đạt biên của mức), rồi chọn giá NHỎ NHẤT.
 * @returns {number|null} null khi không mức nào đạt được (mẫu số ≤ 0 ở mọi mức)
 */
export function giaToiThieuTheoBien(von, phi, ds, kichBan) {
  const a = tyLePhi(phi, kichBan);
  const tu = (Number.isFinite(von) ? von : 0) + phiCoDinh(phi);
  let tot = null;
  ds.forEach((m, i) => {
    const mauSo = 1 - a - (kichBan === 'qc' ? m.co_qc : m.khong_qc) / 100;
    if (mauSo <= 0) return;
    const gia = Math.max(tu / mauSo, tuCua(ds, i));
    if (i < ds.length - 1 && !(gia < m.den)) return;
    if (tot === null || gia < tot) tot = gia;
  });
  return tot;
}

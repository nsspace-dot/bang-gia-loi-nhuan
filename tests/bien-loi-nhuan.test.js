// Bảng "Biên lợi nhuận phải đạt" (TikTok) + giá bán tối thiểu dò theo từng mức. Số liệu GIẢ.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BIEN_MAC_DINH, tuBanGhi, sangBanGhi, loiBien, bienTaiGia, giaToiThieuTheoBien, tuCua } from '../js/core/bien-loi-nhuan.js';
import { tinhLai } from '../js/core/cong-thuc.js';

// phí giả: cố định 5.000 đ; có QC 30%, không QC 25%
const PHI = { phi_vc: 2000, phi_xl: 3000, phi_san: 20, phi_qc: 6, aff_qc: 4, aff_noqc: 5 };
const B = BIEN_MAC_DINH;

test('mặc định 4 mức; mốc dưới nối với mốc trên của mức trước; giá đúng mốc thuộc mức sau', () => {
  assert.equal(B.length, 4);
  assert.deepEqual(B.map((m, i) => [tuCua(B, i), m.den]), [[0, 50000], [50000, 150000], [150000, 300000], [300000, null]]);
  assert.equal(bienTaiGia(B, 49999, 'qc'), 0.225);
  assert.equal(bienTaiGia(B, 50000, 'khongqc'), 0.205);
  assert.equal(bienTaiGia(B, 300000, 'qc'), 0.155);
  assert.equal(bienTaiGia(B, 1e9, 'qc'), 0.155);
});

test('giá tối thiểu: dò từng mức, lấy kết quả rơi đúng khoảng; tại giá đó lãi % ≥ biên của mức', () => {
  // vốn 20.000: mức 1 (22,5%, có QC 30%): (25.000)/(0,475) ≈ 52.632 ≥ 50.000 → không thuộc mức 1
  // mức 2 (20,5%): 25.000/0,495 ≈ 50.505 → thuộc [50.000, 150.000)
  const g = giaToiThieuTheoBien(20000, PHI, B, 'qc');
  assert.ok(Math.abs(g - 25000 / 0.495) < 1e-6, String(g));
  const r = tinhLai(20000, g, PHI);
  assert.ok(r.ptQC >= bienTaiGia(B, g, 'qc') - 1e-12);
  // không QC (25%) ở mức 1: 25.000/0,525 ≈ 47.619 < 50.000 → thuộc mức 1
  assert.ok(Math.abs(giaToiThieuTheoBien(20000, PHI, B, 'khongqc') - 25000 / 0.525) < 1e-6);
  // vốn lớn → rơi vào mức cuối
  const lon = giaToiThieuTheoBien(500000, PHI, B, 'qc');
  assert.ok(Math.abs(lon - 505000 / (1 - 0.3 - 0.155)) < 1e-6);
});

test('giáp mốc: công thức của mức sau ra giá thấp hơn mốc dưới → lấy đúng mốc dưới (không có khe trống)', () => {
  // mức 1: 30% ; mức 2: 10% → vốn sao cho mức 1 ra > 50.000 còn mức 2 ra < 50.000
  const ds = [{ den: 50000, khong_qc: 30, co_qc: 30 }, { den: null, khong_qc: 10, co_qc: 10 }];
  const phi = { phi_san: 20 }; // không phí cố định, 20%
  // mức 1: 21.000/0,5 = 42.000 (<50.000 → thuộc mức 1). Vốn 30.000: mức 1: 60.000 (không thuộc); mức 2: 30.000/0,7 ≈ 42.857 → lấy 50.000
  assert.equal(giaToiThieuTheoBien(21000, phi, ds, 'khongqc'), 42000);
  assert.equal(giaToiThieuTheoBien(30000, phi, ds, 'khongqc'), 50000);
  assert.ok(tinhLai(30000, 50000, phi).ptKhongQC >= 0.1);
});

test('mẫu số ≤ 0 ở mọi mức → null (hiện "—"); chỉ vài mức ≤ 0 thì bỏ qua các mức đó', () => {
  const phiCao = { phi_san: 90 }; // 90% + biên thấp nhất 15,5% ≥ 100%
  assert.equal(giaToiThieuTheoBien(10000, phiCao, B, 'khongqc'), null);
  const ds = [{ den: 100000, khong_qc: 90, co_qc: 90 }, { den: null, khong_qc: 10, co_qc: 10 }];
  // mức 1: 1 − 0,2 − 0,9 < 0 → bỏ; mức 2: 10.000/0,7 ≈ 14.286 → lấy mốc dưới 100.000
  assert.equal(giaToiThieuTheoBien(10000, { phi_san: 20 }, ds, 'khongqc'), 100000);
});

test('kiểm tra nhập: mốc tăng dần, > 0; % từ 0 đến dưới 100; mức cuối không cần mốc', () => {
  assert.deepEqual(loiBien(B), []);
  const sai = [{ den: 50000, khong_qc: 22.5, co_qc: 100 }, { den: 40000, khong_qc: -1, co_qc: 5 }, { den: null, khong_qc: 'x', co_qc: 5 }];
  const l = loiBien(sai).map((x) => `${x.i}:${x.truong}`);
  assert.deepEqual(l.sort(), ['0:co_qc', '1:den', '1:khong_qc', '2:khong_qc']);
  assert.deepEqual(loiBien([{ den: null, khong_qc: 10, co_qc: 10 }]), []);
});

test('bản ghi Sheets ↔ danh sách mức: giữ thứ tự, mức cuối "trở lên"; trống / hỏng → mặc định', () => {
  const bg = sangBanGhi(B);
  assert.deepEqual(bg.map((b) => b.thu_tu), [1, 2, 3, 4]);
  assert.equal(bg[3].den, null);
  assert.deepEqual(tuBanGhi([...bg].reverse()), B);
  assert.deepEqual(tuBanGhi([]), B);
  assert.deepEqual(tuBanGhi([{ thu_tu: 1, den: 50000, khong_qc: 200, co_qc: 1 }]), B);
});

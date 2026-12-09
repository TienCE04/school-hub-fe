import { useState } from 'react';
import type { ChangeEvent, RefObject } from 'react';
import { formatDate } from '../../../shared/utils/vietnamDate';
import type { ScheduleImportValidation } from '../importSchedule';
import type { ImportRow, Semester } from '../types';

interface ImportScheduleCardProps {
  semester?: Semester;
  rows: ImportRow[];
  validation: ScheduleImportValidation | null;
  templateExamples: number;
  dataReady: boolean;
  reading: boolean;
  importing: boolean;
  message: string;
  fileName: string;
  fileRef: RefObject<HTMLInputElement | null>;
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onDownloadTemplate: () => void;
  onChooseFile: () => void;
  onSubmit: () => void;
}

const PAGE_SIZE = 10;

const ImportScheduleCard = ({
  semester,
  rows,
  validation,
  templateExamples,
  dataReady,
  reading,
  importing,
  message,
  fileName,
  fileRef,
  onFileChange,
  onDownloadTemplate,
  onChooseFile,
  onSubmit,
}: ImportScheduleCardProps) => {
  const [page, setPage] = useState(0);
  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages - 1);
  const errors = validation?.errors || [];
  const canImport =
    !!semester &&
    dataReady &&
    !reading &&
    !importing &&
    !!rows.length &&
    !!validation &&
    !errors.length;

  return (
    <div className="card glass import-card">
      <div className="flex-between import-card-heading">
        <div>
          <strong>Nhập lịch sinh viên từ file</strong>
          <p>
            Mỗi dòng là một sinh viên. Các sinh viên cùng môn, mã lớp, ngày bắt
            đầu và khung giờ được gom vào một lịch.
          </p>
        </div>
        <button
          type="button"
          className="btn-secondary"
          disabled={!semester || !dataReady || importing}
          onClick={onDownloadTemplate}
        >
          Tải file mẫu
        </button>
      </div>

      {semester ? (
        <div className="import-template-info">
          <strong>Mẫu cho học kỳ {semester.semesterName}</strong>
          <p>
            Ngày học đầu tiên: {formatDate(semester.startDate)} –{' '}
            {formatDate(semester.endDate)}.
          </p>
          <p>
            {!dataReady
              ? 'Đang chờ tải danh sách lịch của học kỳ.'
              : templateExamples
                ? `File mẫu có ${templateExamples} dòng minh họa lấy từ một lịch và sinh viên đang có trong học kỳ. Giữ hoặc thay bằng dữ liệu bạn muốn nhập.`
                : 'Học kỳ chưa có lịch kèm mã sinh viên phù hợp để làm ví dụ. File mẫu chỉ có tiêu đề cột để bạn điền dữ liệu thật.'}
          </p>
        </div>
      ) : (
        <p className="member-hint import-hint">
          Chọn học kỳ để tải mẫu và nhập lịch.
        </p>
      )}

      <div className="import-controls">
        <input
          ref={fileRef}
          hidden
          type="file"
          accept=".csv,.tsv,text/csv,text/tab-separated-values"
          onChange={onFileChange}
          aria-label="Chọn file lịch CSV hoặc TSV"
        />
        <button
          type="button"
          className="btn-secondary"
          disabled={!semester || !dataReady || importing || reading}
          onClick={onChooseFile}
        >
          {reading ? 'Đang đọc file…' : 'Chọn file lịch'}
        </button>
        <span>{fileName || 'Chưa chọn file CSV/TSV'}</span>
        <button
          type="button"
          className="btn-primary btn-fit"
          disabled={!canImport}
          onClick={onSubmit}
        >
          {importing
            ? 'Đang nhập…'
            : rows.length
              ? `Nhập ${rows.length} dòng`
              : 'Nhập lịch'}
        </button>
      </div>

      <details className="import-guide">
        <summary>Định dạng file và quy tắc nhập</summary>
        <ul>
          <li>
            Bắt buộc:{' '}
            <code>
              studentCode, subjectCode, title, classCode, startDate, startTime,
              endTime
            </code>
            . Mã sinh viên phải có sẵn trong hệ thống.
          </li>
          <li>
            <code>startDate</code>: YYYY-MM-DD, ngày học đầu tiên trong học kỳ.
            Giờ: HH:mm hoặc HH:mm:ss; giờ kết thúc phải sau giờ bắt đầu.
          </li>
          <li>
            Tùy chọn: <code>location</code> (phòng học), <code>session</code>{' '}
            (MORNING/AFTERNOON/EVENING, bỏ trống để suy ra từ giờ),{' '}
            <code>teacherEmail</code> (email giảng viên đã có).
          </li>
          <li>
            CSV/TSV UTF-8, phân cách bằng dấu phẩy, dấu chấm phẩy hoặc tab; tối
            đa 2.000 dòng. Lưu cột mã sinh viên ở dạng văn bản để giữ số 0 đầu
            mã.
          </li>
          <li>
            Mỗi mã lớp chỉ có một lịch. Muốn đổi ngày/khung giờ của lớp đã có,
            dùng nút Sửa ở danh sách lịch.
          </li>
          <li>
            Lịch mới dùng tuần học kỳ; tuần riêng được chỉnh sau khi nhập. Nhập
            lại sẽ cập nhật thông tin và bổ sung thành viên, không xóa sinh viên
            vắng khỏi file.
          </li>
        </ul>
      </details>

      <div aria-live="polite">
        {message && <p className="import-message">{message}</p>}
        {!reading && validation && (
          <>
            {errors.length ? (
              <div className="import-issues" role="alert">
                <strong>Cần sửa {errors.length} lỗi trước khi nhập</strong>
                <ul>
                  {errors.slice(0, 12).map((issue, index) => (
                    <li key={`${issue.row}-${index}`}>
                      {issue.row > 0 && <strong>Dòng {issue.row}: </strong>}
                      {issue.message}
                    </li>
                  ))}
                </ul>
                {errors.length > 12 && (
                  <p>
                    Còn {errors.length - 12} lỗi khác. Sửa file rồi chọn lại để
                    kiểm tra.
                  </p>
                )}
              </div>
            ) : (
              <p className="import-message">
                Đã kiểm tra {rows.length} dòng, gồm {validation.scheduleCount}{' '}
                lịch. Kiểm tra bảng xem trước rồi bấm Nhập lịch. Backend sẽ đối
                chiếu mã sinh viên, giảng viên và lịch trùng trước khi lưu.
              </p>
            )}
            {validation.warnings.map((warning) => (
              <p className="member-hint import-hint" key={warning}>
                {warning}
              </p>
            ))}
          </>
        )}
      </div>

      {rows.length > 0 && !reading && (
        <>
          <div className="table-container import-preview">
            <table>
              <thead>
                <tr>
                  <th>Dòng</th>
                  <th>Mã SV</th>
                  <th>Mã môn</th>
                  <th>Tên môn</th>
                  <th>Lớp</th>
                  <th>Ngày</th>
                  <th>Giờ</th>
                  <th>Giảng viên</th>
                  <th>Kiểm tra</th>
                </tr>
              </thead>
              <tbody>
                {rows
                  .slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE)
                  .map((row, index) => {
                    const rowNumber = currentPage * PAGE_SIZE + index + 2;
                    const rowErrors = errors.filter(
                      (issue) => issue.row === rowNumber,
                    );
                    return (
                      <tr
                        key={rowNumber}
                        className={
                          rowErrors.length ? 'import-invalid-row' : undefined
                        }
                      >
                        <td>{rowNumber}</td>
                        <td>{row.studentCode}</td>
                        <td>{row.subjectCode}</td>
                        <td>{row.title}</td>
                        <td>{row.classCode}</td>
                        <td>{row.startDate}</td>
                        <td>
                          {row.startTime}–{row.endTime}
                        </td>
                        <td>{row.teacherEmail || '—'}</td>
                        <td>
                          {rowErrors.length ? (
                            <span
                              className="error-text"
                              title={rowErrors
                                .map((issue) => issue.message)
                                .join('\n')}
                            >
                              {rowErrors.length} lỗi
                            </span>
                          ) : (
                            '—'
                          )}
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
          <div className="flex-between import-pagination">
            <small>
              Dòng {currentPage * PAGE_SIZE + 1}–
              {Math.min((currentPage + 1) * PAGE_SIZE, rows.length)}/{rows.length}{' '}
              · Trang {currentPage + 1}/{totalPages}
            </small>
            <div className="button-row">
              <button
                type="button"
                className="btn-secondary"
                disabled={currentPage === 0}
                onClick={() => setPage(currentPage - 1)}
              >
                Trước
              </button>
              <button
                type="button"
                className="btn-secondary"
                disabled={currentPage + 1 >= totalPages}
                onClick={() => setPage(currentPage + 1)}
              >
                Sau
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ImportScheduleCard;

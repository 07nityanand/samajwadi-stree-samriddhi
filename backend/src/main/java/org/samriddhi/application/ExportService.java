package org.samriddhi.application;

import jakarta.persistence.EntityManager;
import java.io.IOException;
import java.io.OutputStream;
import java.io.OutputStreamWriter;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.function.Consumer;
import java.util.stream.Collectors;
import org.apache.poi.xssf.streaming.SXSSFWorkbook;
import org.openpdf.text.Document;
import org.openpdf.text.FontFactory;
import org.openpdf.text.PageSize;
import org.openpdf.text.Paragraph;
import org.openpdf.text.pdf.BaseFont;
import org.openpdf.text.pdf.FontSelector;
import org.openpdf.text.pdf.LayoutProcessor;
import org.openpdf.text.pdf.PdfPCell;
import org.openpdf.text.pdf.PdfPTable;
import org.openpdf.text.pdf.PdfWriter;
import org.samriddhi.common.ApiException;
import org.samriddhi.common.Time;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Exports read in keyset batches so memory use does not grow with the result size. */
@Service
public class ExportService {
    static final int BATCH = 500;
    public static final int MAX_EXCEL_ROWS = 200_000;
    public static final int MAX_PDF_ROWS = 2_000;

    private static final List<String> HEADERS = List.of("Application ID", "Submitted (IST)", "Status", "Name",
            "Father/Husband", "Age", "Gender", "Mobile", "Address", "Constituency", "District", "State", "PIN",
            "Women", "Women amount", "Wedding", "Bride", "Wedding date", "Farmer loan", "Electricity due",
            "Unemployed name", "Unemployed age", "Unemployed mobile", "Unemployed count", "Allowance/month",
            "Laptop students", "Remarks");

    private final ApplicationRepository applications;
    private final EntityManager entityManager;

    public ExportService(ApplicationRepository applications, EntityManager entityManager) {
        this.applications = applications;
        this.entityManager = entityManager;
    }

    public long count(ApplicationFilter filter) {
        return applications.count(filter.spec(true));
    }

    @Transactional(readOnly = true)
    public void csv(ApplicationFilter filter, OutputStream out) throws IOException {
        var writer = new OutputStreamWriter(out, StandardCharsets.UTF_8);
        writer.write('\uFEFF'); // lets Excel detect UTF-8
        writer.write(csvLine(HEADERS));
        forEach(filter, a -> {
            try {
                writer.write(csvLine(row(a)));
            } catch (IOException e) {
                throw new java.io.UncheckedIOException(e);
            }
        });
        writer.flush();
    }

    @Transactional(readOnly = true)
    public void excel(ApplicationFilter filter, OutputStream out) throws IOException {
        requireAtMost(filter, MAX_EXCEL_ROWS, "Excel");
        try (var book = new SXSSFWorkbook(100)) {
            var sheet = book.createSheet("Applications");
            int[] index = {0};
            Consumer<List<String>> add = values -> {
                var row = sheet.createRow(index[0]++);
                for (int i = 0; i < values.size(); i++) {
                    // String cells are never evaluated as formulas.
                    row.createCell(i).setCellValue(values.get(i));
                }
            };
            add.accept(HEADERS);
            sheet.createFreezePane(0, 1);
            forEach(filter, a -> add.accept(row(a)));
            book.write(out);
        }
    }

    @Transactional(readOnly = true)
    public void pdf(ApplicationFilter filter, OutputStream out) throws IOException {
        requireAtMost(filter, MAX_PDF_ROWS, "PDF");
        LayoutProcessor.enableKernLiga(); // shapes Devanagari correctly
        var document = new Document(PageSize.A4.rotate(), 24, 24, 24, 24);
        var writer = PdfWriter.getInstance(document, out);
        document.open();
        // Loaded by classpath name: the shaping engine looks the font up again under this name.
        var base = BaseFont.createFont("fonts/NotoSansDevanagari-Regular.ttf", BaseFont.IDENTITY_H, BaseFont.EMBEDDED);
        // Helvetica covers Latin text; the Devanagari font has no Latin letters, so it is the fallback.
        var font = fonts(base, 8);
        document.add(new Paragraph(fonts(base, 13).process("Applications - exported " + Time.today())));
        var table = new PdfPTable(new float[]{13, 9, 10, 15, 14, 4, 10, 14, 11});
        table.setWidthPercentage(100);
        table.setSpacingBefore(10);
        table.setHeaderRows(1);
        for (String h : List.of("Application ID", "Date", "Status", "Name", "Father/Husband", "Age", "Mobile", "Constituency", "District")) {
            table.addCell(new PdfPCell(font.process(h)));
        }
        forEach(filter, a -> {
            for (String v : List.of(a.getApplicationNo(), a.getSubmittedDate().toString(), a.getStatus().name(),
                    a.getName(), a.getGuardian(), String.valueOf(a.getAge()), a.getMobile(), a.getConstituency(), a.getDistrict())) {
                table.addCell(new PdfPCell(font.process(v)));
            }
        });
        document.add(table);
        document.close();
        writer.flush();
    }

    private static FontSelector fonts(BaseFont devanagari, float size) {
        var selector = new FontSelector();
        selector.addFont(FontFactory.getFont(FontFactory.HELVETICA, size));
        selector.addFont(new org.openpdf.text.Font(devanagari, size));
        return selector;
    }

    private void requireAtMost(ApplicationFilter filter, int max, String format) {
        if (count(filter) > max) {
            throw ApiException.badRequest(format + " export is limited to " + max + " rows. Narrow the filters or use CSV.");
        }
    }

    private void forEach(ApplicationFilter filter, Consumer<Application> consumer) {
        long lastId = 0;
        while (true) {
            long after = lastId;
            var spec = filter.spec(true).and((root, q, cb) -> cb.greaterThan(root.get("id"), after));
            var batch = applications.findBy(spec, q -> q.sortBy(Sort.by("id")).limit(BATCH).all());
            batch.forEach(consumer);
            if (batch.size() < BATCH) {
                return;
            }
            lastId = batch.getLast().getId();
            entityManager.clear();
        }
    }

    private static List<String> row(Application a) {
        var d = a.getDetails();
        String students = a.getStudents().stream()
                .map(s -> s.getName() + " (" + s.getStudyStatus() + ", " + s.getMobile() + ")")
                .collect(Collectors.joining("; "));
        return java.util.stream.Stream.of(a.getApplicationNo(),
                a.getSubmittedAt().atZone(Time.IST).toLocalDateTime().withNano(0).toString(), a.getStatus(),
                a.getName(), a.getGuardian(), a.getAge(), a.getGender(), a.getMobile(), a.getAddress(),
                a.getConstituency(), a.getDistrict(), a.getState(), a.getPincode(), d.getWomenCount(), d.getWomenAmount(),
                d.isWedding() ? "yes" : "no", d.getBrideName(), d.getWeddingDate(), d.getFarmerLoan(), d.getElectricityDue(),
                d.getUnempName(), d.getUnempAge(), d.getUnempMobile(), d.getUnempCount(), d.getUnempAmount(),
                students, a.getRemarks())
                .map(v -> v == null ? "" : v.toString()).toList();
    }

    static String csvLine(List<String> values) {
        return values.stream().map(ExportService::csvCell).collect(Collectors.joining(",", "", "\r\n"));
    }

    static String csvCell(String value) {
        // Neutralise spreadsheet formula injection from applicant-supplied text.
        if (!value.isEmpty() && "=+-@\t\r".indexOf(value.charAt(0)) >= 0) {
            value = "'" + value;
        }
        return '"' + value.replace("\"", "\"\"") + '"';
    }
}

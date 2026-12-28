package org.samriddhi.application;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import lombok.Getter;
import lombok.Setter;
import org.samriddhi.admin.AdminUser;

@Entity
@Table(name = "applications")
@Getter
@Setter
public class Application {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String applicationNo;
    private String submissionKey;
    private String dedupeHash;
    private String name;
    private String guardian;
    private int age;
    private String gender;
    private String mobile;
    private String address;
    private int constituencyNo;
    private String constituency;
    private String district;
    private String state;
    private String pincode;
    private String language;
    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private ApplicationStatus status;
    private String remarks;
    private Instant submittedAt;
    private LocalDate submittedDate;
    private Instant statusUpdatedAt;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "status_updated_by")
    private AdminUser statusUpdatedBy;
    @Version
    private long version;

    @OneToOne(mappedBy = "application", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private ApplicationDetails details;

    @OneToMany(mappedBy = "application", cascade = CascadeType.ALL)
    @OrderBy("id")
    private List<LaptopStudent> students = new ArrayList<>();
}

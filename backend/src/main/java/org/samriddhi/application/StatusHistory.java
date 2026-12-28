package org.samriddhi.application;

import jakarta.persistence.*;
import java.time.Instant;
import lombok.Getter;
import lombok.Setter;
import org.samriddhi.admin.AdminUser;

@Entity
@Table(name = "application_status_history")
@Getter
@Setter
public class StatusHistory {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long applicationId;
    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private ApplicationStatus fromStatus;
    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private ApplicationStatus toStatus;
    private String remarks;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "changed_by")
    private AdminUser changedBy;
    private Instant changedAt;
}

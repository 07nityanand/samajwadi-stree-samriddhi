package org.samriddhi.application;

import jakarta.persistence.*;
import java.time.LocalDate;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "application_details")
@Getter
@Setter
public class ApplicationDetails {
    @Id
    private Long applicationId;
    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "application_id")
    private Application application;
    private int womenCount;
    private long womenAmount;
    private boolean wedding;
    private String brideName;
    private LocalDate weddingDate;
    private boolean dues;
    private Long farmerLoan;
    private Long electricityDue;
    private String unempName;
    private Integer unempAge;
    private String unempMobile;
    private int unempCount;
    private long unempAmount;
    private int laptopCount;
    private boolean upResident;
}

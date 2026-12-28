package org.samriddhi.admin;

import jakarta.persistence.*;
import lombok.Getter;

@Entity
@Table(name = "permissions")
@Getter
public class Permission {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String name;
}

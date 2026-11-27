package br.com.datapulse.ctiinsights.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "consultores")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Consultor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String nome;
}

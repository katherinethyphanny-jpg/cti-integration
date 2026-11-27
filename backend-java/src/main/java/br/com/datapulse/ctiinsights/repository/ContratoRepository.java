package br.com.datapulse.ctiinsights.repository;

import br.com.datapulse.ctiinsights.model.Contrato;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ContratoRepository extends JpaRepository<Contrato, Long> {
    List<Contrato> findByClienteId(Long clienteId);
}

package br.com.datapulse.ctiinsights.repository;

import br.com.datapulse.ctiinsights.model.Insight;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface InsightRepository extends JpaRepository<Insight, Long> {
    List<Insight> findAllByOrderByCriadoEmDesc();
}

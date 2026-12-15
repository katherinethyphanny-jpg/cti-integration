package br.com.datapulse.ctiinsights.controller;

import br.com.datapulse.ctiinsights.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/dashboard")
    public Map<String, Object> dashboard() {
        return dashboardService.dashboard();
    }

    @GetMapping("/lotes")
    public List<Map<String, Object>> lotes() {
        return dashboardService.lotes();
    }
}

package br.com.datapulse.ctiinsights.controller;

import br.com.datapulse.ctiinsights.dto.UsuarioResponse;
import br.com.datapulse.ctiinsights.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/cadastros")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/pendentes")
    public List<UsuarioResponse> pendentes() {
        return adminService.listarPendentes();
    }

    @PutMapping("/{id}/aprovar")
    public UsuarioResponse aprovar(@PathVariable Long id) {
        return adminService.aprovar(id);
    }

    @PutMapping("/{id}/rejeitar")
    public UsuarioResponse rejeitar(@PathVariable Long id) {
        return adminService.rejeitar(id);
    }
}

import { defineStore } from 'pinia'
import axios from 'axios'

export const useDadosStore = defineStore('dados', {
  state: () => ({
    registros: [],
    kpis: { totalClientes: 0, servicoMaisContratado: '-', concentracaoSegmento: '-' },
    filtros: { nivel: '', segmento: '', consultor: '' },
    carregando: false,
    alertasQualidade: []
  }),
  getters: {
    registrosFiltrados: (state) => {
      return state.registros.filter(item => {
        const matchNivel = !state.filtros.nivel || item.nivel_cliente === state.filtros.nivel
        const matchSeg = !state.filtros.segmento || item.segmento === state.filtros.segmento
        const matchCons = !state.filtros.consultor || item.consultor?.toLowerCase().includes(state.filtros.consultor.toLowerCase())
        return matchNivel && matchSeg && matchCons
      })
    }
  },
  actions: {
    async carregarDashboard() {
      try {
        const { data } = await axios.get('http://localhost:8000/api/analise')
        this.registros = data.registros
        this.kpis = data.kpis
        this.alertasQualidade = data.alertas_qualidade
      } catch (e) { console.error(e) }
    },
    async importarExcel(arquivo) {
      const fd = new FormData()
      fd.append('file', arquivo)
      await axios.post('http://localhost:8000/api/upload-excel', fd)
      await this.carregarDashboard()
    },
    async cadastrarRegistro(reg) {
      await axios.post('http://localhost:8000/api/registros', reg)
      await this.carregarDashboard()
    }
  }
})
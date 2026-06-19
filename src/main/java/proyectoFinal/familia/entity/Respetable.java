package proyectoFinal.familia.entity;

import java.util.ArrayList;
import java.util.Collection;

public class Respetable extends Integrante {

	// constantes
	private static final Integer HONOR_POR_TITULO = Integer.valueOf(10);
	
	// atributos
	private Collection<Titulo> titulos;
	private Boolean tieneCargoPolitico;

	// constructores
	public Respetable(Integer id,String nombre, Integer puntosDeHonor, Boolean cargoPolitico) {
		super(id,nombre, puntosDeHonor);
		this.titulos = new ArrayList<Titulo>();
		this.tieneCargoPolitico = cargoPolitico;
	}
	
	public Collection<Titulo> getTitulos(){
		return this.titulos;
	}
	
	
	public Boolean getTieneCargoPolitico() {
		return this.tieneCargoPolitico;
	}
	
	public void setCargoPolitico (Boolean nuevoValor) {
		this.tieneCargoPolitico = nuevoValor;
	}

	// metodos
	@Override
	public Integer honor() {
		return this.puntosDeHonor + this.honorTitulos();
	}

	@Override
	public Boolean esCapo() {
		return this.tieneHonorParaSerCapo() && this.tieneCargoPolitico;
	}

	private Integer honorTitulos() {
		return this.titulos.size() * HONOR_POR_TITULO;
	}

	public void add(Titulo titulo) {
		this.titulos.add(titulo);
	}
}

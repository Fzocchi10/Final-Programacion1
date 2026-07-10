package proyectoFinal.familia.controller;

import java.util.Collection;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import proyectoFinal.familia.Dto.CriminalDto;
import proyectoFinal.familia.Dto.RespetableDto;
import proyectoFinal.familia.entity.Ametralladora;
import proyectoFinal.familia.entity.Bomba;
import proyectoFinal.familia.entity.Criminal;
import proyectoFinal.familia.entity.Cuchillo;
import proyectoFinal.familia.entity.Integrante;
import proyectoFinal.familia.entity.Respetable;
import proyectoFinal.familia.entity.Titulo;
import proyectoFinal.familia.store.Store;

@RestController
@RequestMapping("/integrantes")
@CrossOrigin(origins = "*")
public class IntegranteController {
	
	 @GetMapping("/listar")
	 public Collection<Integrante> listar(){
		 return Store.getInstance().findAll();
	}
	 
	 private Criminal obtenerCriminal(Integer id) {

	    Integrante integrante = Store.getInstance().findById(id);

	    if (integrante instanceof Criminal) {
	        return (Criminal) integrante;
	    }

	    return null;
	}
	 
	 private Respetable obtenerRespetable(Integer id) {

	    Integrante integrante = Store.getInstance().findById(id);

	    if (integrante instanceof Respetable) {
	        return (Respetable) integrante;
	    }

	    return null;
	}
	
	@PostMapping("/agregarCriminal")
	public CriminalDto agregar (@RequestBody CriminalDto cDto) {
		Criminal criminal = obtenerCriminal(cDto.getId());
		
		if (criminal != null) {
			return null;
	    } else {
	    	Store.getInstance().add(cDto.toModel());
	        return cDto;
	    }
	}
	
	@PostMapping("/agregarRespetable")
	public RespetableDto agregar (@RequestBody RespetableDto rDto) {
		Respetable respetable = obtenerRespetable(rDto.getId());

    	if (respetable != null) {
    		return null;
    	} else {
    		Store.getInstance().add(rDto.toModel());
    		return rDto;
    	}	
	}
	
	@PutMapping("/agregarTitulo/{id}")
	public String agregarTitulo(@PathVariable Integer id, @RequestBody Titulo titulo) {
		Respetable respetable = obtenerRespetable(id);
		
		if (respetable != null) {
			respetable.add(titulo);
			return "Se agrego el titulo " + titulo.getDescripcion() + " al id " + id; 
		}
		
		return "El id: " + id + " no corresponde a un respetable";
	}
	
	@PutMapping("/modificarNombreCriminal")
	public String modificar(@RequestBody CriminalDto cDto ) {
		Criminal criminal = obtenerCriminal(cDto.getId());
		
		if (criminal == null) {
	        return "El id no corresponde a un Respetable.";
	    }
		
		if (criminal != null) {
			criminal.setNombre(cDto.getNombre());
		}
		return "Criminal con el id "+ cDto.getId() + "se le ha modificado el nombre";
		
	}
	@PutMapping("/modificarNombreRespetable")
	public String modificar(@RequestBody RespetableDto rDto ) {
		Respetable respetable = obtenerRespetable(rDto.getId());
		
		if (respetable == null) {
	        return "El id no corresponde a un Respetable.";
	    }
		
		if (respetable != null) {
			respetable.setNombre(rDto.getNombre());
		}
		
		return "Respetable con el id "+ rDto.getId() + "se le ha modificado el nombre";
	}
	
	
	@PostMapping("/agregarBomba/{id}")
	public String agregarBomba(@PathVariable Integer id) {
		Criminal criminal = obtenerCriminal(id);
		
		if (criminal == null) {
	        return "El id no corresponde a un Criminal.";
	    }
		
		Bomba bomba = new Bomba();
		criminal.add(bomba);
		return "Se agrego bomba";
		
		}
	
	@PostMapping("/agregarCuchillo/{id}/{puntosDeHonor}")
	public String agregarCuchillo(@PathVariable Integer id, @PathVariable Integer puntosDeHonor) {
		Criminal criminal = obtenerCriminal(id);
		
		if (criminal == null) {
	        return "El id no corresponde a un Criminal.";
	    }
		
		Cuchillo cuchillo = new Cuchillo(puntosDeHonor);
		criminal.add(cuchillo);
		return "Se agrego cuchillo";

		}
	
	@PostMapping("/agregarAmetralladora/{id}/{potencia}")
	public String agregarAmetralladora(@PathVariable Integer id, @PathVariable Integer potencia) {
		Criminal criminal = obtenerCriminal(id);
				
		if (criminal == null) {
	        return "El id no corresponde a un Criminal.";
	    }
		
		Ametralladora ametralladora = new Ametralladora(potencia);
		criminal.add(ametralladora);
		return "Se agrego ametralladora";
	}
	
	@DeleteMapping("/eliminarIntegrante/{id}")
	public String eliminar (@PathVariable Integer id) {
			Store.getInstance().remove(id);
			return "Se elimino el integrante con id " + id;

	}
}
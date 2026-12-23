import { Component } from '@angular/core';
import { JOBS } from '../../shared/jobs';

@Component({
  selector: 'app-experience',
  templateUrl: './experience.component.html',
  styleUrls: ['./experience.component.scss']
})
export class ExperienceComponent {
  readonly jobs = JOBS;

  // No computador o emprego atual já abre com as responsabilidades; no celular tudo começa fechado
  // para a página não ficar comprida demais.
  readonly openFirst = typeof window === 'undefined' || window.matchMedia('(min-width: 861px)').matches;
}

import { Component, ElementRef, NgZone, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import emailjs from '@emailjs/browser';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';

// Chave pública do reCAPTCHA v2 invisível (a secreta fica só no painel do EmailJS)
const RECAPTCHA_SITE_KEY = '6LdtuE4uAAAAACkhkZmxCRmdj66ljcRGeluDmn6V';

declare global {
  interface Window {
    grecaptcha?: any;
    onRecaptchaLoad?: () => void;
  }
}

@Component({
  selector: 'app-contact',
  templateUrl: './contact.component.html',
  styleUrls: ['./contact.component.scss']
})
export class ContactComponent {
  sending = false;

  @ViewChild('captcha') private captchaHost?: ElementRef<HTMLDivElement>;
  private captchaReady?: Promise<number>;
  private captchaWidgetId: number | null = null;

  // Anti-spam: quando a página abriu (pessoas levam bem mais que isso para preencher)
  private readonly openedAt = Date.now();
  private readonly minFillMs = 3000;

  form: FormGroup = this.fb.group({
    from_name: ['', Validators.required],
    to_name: 'Igor',
    from_email: ['', [Validators.required, Validators.email]],
    subject: ['', Validators.required],
    message: ['', Validators.required],
    website: '', // pote de mel: escondido de pessoas, bots preenchem
  });

  constructor(
    private fb: FormBuilder,
    private toastr: ToastrService,
    private translate: TranslateService,
    private zone: NgZone
  ) {}

  // O script do Google só carrega quando a pessoa começa a usar o formulário,
  // assim quem só está olhando o portfólio não baixa nada a mais
  onFormFocus(): void {
    this.loadCaptcha().catch(() => {});
  }

  async sendEmail(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    // Bot detectado: finge que enviou e não manda nada (para o bot não aprender)
    if (this.looksLikeBot()) {
      this.toastr.success(this.translate.instant('contact.sent'));
      this.resetForm();
      return;
    }

    // Pede a verificação ao Google. Para quase todo mundo ela passa direto;
    // se o Google desconfiar, mostra o desafio de imagens e só envia depois.
    try {
      const widgetId = await this.loadCaptcha();
      window.grecaptcha.reset(widgetId);
      window.grecaptcha.execute(widgetId);
    } catch {
      this.toastr.error(this.translate.instant('contact.error'));
    }
  }

  private async deliver(token: string): Promise<void> {
    this.sending = true;
    try {
      emailjs.init('om9JU7xsQOs2OrigJ');
      await emailjs.send('service_ru5yn2r', 'template_n66iswf', {
        from_name: this.form.value.from_name,
        to_name: 'Igor',
        from_email: this.form.value.from_email,
        subject: this.form.value.subject,
        message: this.form.value.message,
        'g-recaptcha-response': token,
      });
      this.toastr.success(this.translate.instant('contact.sent'));
      this.resetForm();
    } catch {
      this.toastr.error(this.translate.instant('contact.error'));
    } finally {
      this.sending = false;
    }
  }

  private resetForm(): void {
    this.form.reset({ to_name: 'Igor', website: '' });
    if (this.captchaWidgetId !== null) window.grecaptcha?.reset(this.captchaWidgetId);
  }

  private loadCaptcha(): Promise<number> {
    if (this.captchaReady) return this.captchaReady;

    this.captchaReady = new Promise<number>((resolve, reject) => {
      const render = () => {
        const host = this.captchaHost?.nativeElement;
        if (!host) return reject();
        this.captchaWidgetId = window.grecaptcha.render(host, {
          sitekey: RECAPTCHA_SITE_KEY,
          size: 'invisible',
          badge: 'inline',
          callback: (token: string) => this.zone.run(() => this.deliver(token)),
        });
        resolve(this.captchaWidgetId!);
      };

      if (window.grecaptcha?.render) return render();

      window.onRecaptchaLoad = () => this.zone.run(render);
      const lang = this.translate.currentLang === 'en' ? 'en' : 'pt-BR';
      const script = document.createElement('script');
      script.src = `https://www.google.com/recaptcha/api.js?onload=onRecaptchaLoad&render=explicit&hl=${lang}`;
      script.async = true;
      script.onerror = () => {
        this.captchaReady = undefined; // deixa tentar de novo
        reject();
      };
      document.head.appendChild(script);
    });

    return this.captchaReady;
  }

  private looksLikeBot(): boolean {
    const { website, from_name, subject, message } = this.form.value;

    if (website) return true;
    if (Date.now() - this.openedAt < this.minFillMs) return true;

    // Texto aleatório tipo "KAKQPBnavatnaSkmDnrSA": nome, assunto e mensagem
    // todos sem espaço e com maiúsculas soltas no meio
    return [from_name, subject, message].every((v: string) => this.isGibberish(v));
  }

  private isGibberish(value: string): boolean {
    const text = (value ?? '').trim();
    if (text.length < 10 || /\s/.test(text)) return false;
    const innerUppercase = text.slice(1).replace(/[^A-Z]/g, '').length;
    return innerUppercase >= 3;
  }

  isFieldInvalid(field: string): boolean {
    const control = this.form.get(field);
    return !!control && control.invalid && control.touched;
  }
}

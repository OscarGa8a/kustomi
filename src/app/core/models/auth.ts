/**
 * Representa un usuario autenticado en el sistema Kustomi.
 * Contiene información básica del perfil y permisos del usuario.
 *
 * @interface
 * @since v1.0.0
 *
 * @example
 * ```typescript
 * const user: User = {
 *   id: 'usr_123456789',
 *   email: 'usuario@kustomi.com',
 *   firstName: 'Juan',
 *   lastName: 'Pérez',
 *   role: 'customer'
 * };
 *
 * // Uso en componente con signals
 * const currentUser = signal<User | null>(null);
 * currentUser.set(user);
 * ```
 *
 * @example
 * ```typescript
 * // Validación de permisos basada en rol
 * function canAccessAdminPanel(user: User): boolean {
 *   return user.role === 'admin';
 * }
 *
 * // En un guard o servicio
 * const authService = inject(AuthService);
 * const user = authService.currentUser();
 * if (user && canAccessAdminPanel(user)) {
 *   // Permitir acceso
 * }
 * ```
 */
export interface User {
  /**
   * Identificador único del usuario en el sistema.
   * Formato: 'usr_' seguido de 9 dígitos numéricos.
   *
   * @example 'usr_123456789'
   */
  id: string;

  /**
   * Dirección de correo electrónico del usuario.
   * Debe ser una dirección válida y única en el sistema.
   *
   * @example 'usuario@kustomi.com'
   */
  email: string;

  /**
   * Nombre del usuario.
   * Se utiliza para personalización y comunicación.
   *
   * @example 'Juan'
   */
  firstName: string;

  /**
   * Apellido del usuario.
   * Se combina con firstName para mostrar el nombre completo.
   *
   * @example 'Pérez'
   */
  lastName: string;

  /**
   * Rol del usuario en el sistema.
   * Determina los permisos y funcionalidades disponibles.
   *
   * - `customer`: Usuario estándar con acceso a funciones de cliente
   * - `admin`: Usuario administrador con acceso completo al sistema
   *
   * @example 'customer' | 'admin'
   */
  role: 'customer' | 'admin';
}

/**
 * DTO (Data Transfer Object) para solicitudes de autenticación de usuarios.
 * Contiene las credenciales mínimas necesarias para el proceso de login.
 *
 * @interface
 * @since v1.0.0
 *
 * @example
 * ```typescript
 * // Uso en formulario de login con signals
 * @Component({
 *   selector: 'app-login',
 *   template: `
 *     <form (ngSubmit)="onSubmit()">
 *       <input [(ngModel)]="email" type="email" required>
 *       <input [(ngModel)]="password" type="password" required>
 *       <button type="submit">Iniciar Sesión</button>
 *     </form>
 *   `
 * })
 * export class LoginComponent {
 *   protected readonly authService = inject(AuthService);
 *   protected readonly email = signal('');
 *   protected readonly password = signal('');
 *
 *   async onSubmit(): Promise<void> {
 *     const loginDto: LoginDto = {
 *       email: this.email(),
 *       password: this.password()
 *     };
 *     await this.authService.login(loginDto);
 *   }
 * }
 * ```
 *
 * @example
 * ```typescript
 * // Uso en servicio de autenticación
 * @Injectable({ providedIn: 'root' })
 * export class AuthService {
 *   private readonly http = inject(HttpClient);
 *
 *   async login(credentials: LoginDto): Promise<User> {
 *     const response = await this.http.post<AuthResponse>('/api/auth/login', credentials).toPromise();
 *     return response.user;
 *   }
 * }
 * ```
 */
export interface LoginDto {
  /**
   * Dirección de correo electrónico del usuario.
   * Debe ser una dirección válida registrada en el sistema.
   *
   * @example 'usuario@kustomi.com'
   */
  email: string;

  /**
   * Contraseña del usuario.
   * Debe cumplir con los requisitos mínimos de seguridad del sistema.
   *
   * @security Esta información debe manejarse de forma segura y nunca almacenarse en logs
   * @example 'MiContraseñaSegura123!'
   */
  password: string;
}

/**
 * DTO (Data Transfer Object) para solicitudes de registro de nuevos usuarios.
 * Extiende LoginDto agregando información adicional del perfil.
 *
 * @interface
 * @extends LoginDto
 * @since v1.0.0
 *
 * @example
 * ```typescript
 * // Uso en formulario de registro con reactive forms
 * @Component({
 *   selector: 'app-register',
 *   template: `
 *     <form [formGroup]="registerForm" (ngSubmit)="onSubmit()">
 *       <input formControlName="firstName" placeholder="Nombre" required>
 *       <input formControlName="lastName" placeholder="Apellido" required>
 *       <input formControlName="email" type="email" placeholder="Email" required>
 *       <input formControlName="password" type="password" placeholder="Contraseña" required>
 *       <button type="submit" [disabled]="registerForm.invalid">Registrarse</button>
 *     </form>
 *   `
 * })
 * export class RegisterComponent {
 *   private readonly authService = inject(AuthService);
 *   private readonly fb = inject(FormBuilder);
 *
 *   protected readonly registerForm = this.fb.group({
 *     firstName: ['', Validators.required],
 *     lastName: ['', Validators.required],
 *     email: ['', [Validators.required, Validators.email]],
 *     password: ['', [Validators.required, Validators.minLength(8)]]
 *   });
 *
 *   async onSubmit(): Promise<void> {
 *     if (this.registerForm.valid) {
 *       const registerDto: RegisterDto = this.registerForm.value as RegisterDto;
 *       await this.authService.register(registerDto);
 *     }
 *   }
 * }
 * ```
 *
 * @example
 * ```typescript
 * // Uso en servicio con validación
 * @Injectable({ providedIn: 'root' })
 * export class AuthService {
 *   private readonly http = inject(HttpClient);
 *
 *   async register(userData: RegisterDto): Promise<User> {
 *     // Validar datos antes del envío
 *     this.validateRegistrationData(userData);
 *
 *     const response = await this.http.post<AuthResponse>('/api/auth/register', userData).toPromise();
 *     return response.user;
 *   }
 *
 *   private validateRegistrationData(data: RegisterDto): void {
 *     if (!data.firstName.trim() || !data.lastName.trim()) {
 *       throw new Error('Nombre y apellido son requeridos');
 *     }
 *     if (!this.isValidEmail(data.email)) {
 *       throw new Error('Email inválido');
 *     }
 *   }
 * }
 * ```
 */
export interface RegisterDto extends LoginDto {
  /**
   * Nombre del nuevo usuario.
   * Se utiliza para crear el perfil y personalizar la experiencia.
   *
   * @example 'Juan'
   */
  firstName: string;

  /**
   * Apellido del nuevo usuario.
   * Se combina con firstName para crear el nombre completo del perfil.
   *
   * @example 'Pérez'
   */
  lastName: string;
}

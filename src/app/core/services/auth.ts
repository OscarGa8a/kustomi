import { Injectable, signal, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Api } from './api';
import { Observable, tap, catchError, of } from 'rxjs';
import { LoginDto, RegisterDto, User } from './../models/auth';

/**
 * Servicio de autenticación para gestión completa de usuarios en Kustomi.
 * Proporciona funcionalidad reactiva para login, registro, logout y gestión de estado
 * de autenticación usando Angular signals.
 *
 * @injectable
 * @since v1.0.0
 * @version 2.1.0
 *
 * @example
 * ```typescript
 * @Component({
 *   selector: 'app-login',
 *   template: `
 *     <form (ngSubmit)="handleLogin()">
 *       <input [(ngModel)]="email" type="email" required>
 *       <input [(ngModel)]="password" type="password" required>
 *       <button type="submit" [disabled]="!isAuthenticated()">
 *         {{ isAuthenticated() ? 'Autenticado' : 'Iniciar Sesión' }}
 *       </button>
 *     </form>
 *   `
 * })
 * export class LoginComponent {
 *   private readonly authService = inject(Auth);
 *   protected readonly email = signal('');
 *   protected readonly password = signal('');
 *
 *   // Computed signals reactivos
 *   protected readonly isAuthenticated = this.authService.isAuthenticated;
 *   protected readonly currentUser = this.authService.user;
 *
 *   async handleLogin(): Promise<void> {
 *     const credentials: LoginDto = {
 *       email: this.email(),
 *       password: this.password()
 *     };
 *
 *     this.authService.login(credentials).subscribe({
 *       next: () => console.log('Login exitoso'),
 *       error: (error) => console.error('Error en login:', error)
 *     });
 *   }
 * }
 * ```
 *
 * @example
 * ```typescript
 * // Uso en guards para protección de rutas
 * export const adminGuard: CanActivateFn = () => {
 *   const authService = inject(Auth);
 *   const isAdmin = authService.isAdmin();
 *
 *   if (!isAdmin) {
 *     console.warn('Acceso denegado: permisos de administrador requeridos');
 *     return false;
 *   }
 *
 *   return true;
 * };
 * ```
 */
@Injectable({
  providedIn: 'root',
})
export class Auth {
  private api = inject(Api);
  private router = inject(Router);

  /**
   * Signal que contiene la información del usuario autenticado actualmente.
   * Se actualiza automáticamente durante login, logout y actualización de perfil.
   *
   * @signal
   * @private
   * @returns {WritableSignal<User | null>} Usuario actual o null si no está autenticado
   */
  private currentUser = signal<User | null>(null);

  /**
   * Signal que contiene el token de autenticación JWT.
   * Se utiliza para autorización en requests HTTP.
   *
   * @signal
   * @private
   * @returns {WritableSignal<string | null>} Token JWT o null si no está autenticado
   */
  private token = signal<string | null>(null);

  /**
   * Computed signal que indica si el usuario está autenticado.
   * Se actualiza reactivamente cuando cambia el estado del usuario.
   *
   * @computed
   * @readonly
   * @returns {Signal<boolean>} true si hay un usuario autenticado, false en caso contrario
   *
   * @example
   * ```typescript
   * const authService = inject(Auth);
   * const isLoggedIn = authService.isAuthenticated();
   *
   * // En template
   * @if (authService.isAuthenticated()) {
   *   <app-user-dashboard />
   * } @else {
   *   <app-login-form />
   * }
   * ```
   */
  isAuthenticated = computed(() => !!this.currentUser());

  /**
   * Computed signal que indica si el usuario actual tiene rol de administrador.
   * Se actualiza reactivamente cuando cambia el usuario o su rol.
   *
   * @computed
   * @readonly
   * @returns {Signal<boolean>} true si el usuario es admin, false en caso contrario
   *
   * @example
   * ```typescript
   * const authService = inject(Auth);
   *
   * // En template para mostrar funciones de admin
   * @if (authService.isAdmin()) {
   *   <app-admin-panel />
   * }
   *
   * // En componente para lógica condicional
   * const canManageUsers = computed(() => authService.isAdmin());
   * ```
   */
  isAdmin = computed(() => this.currentUser()?.role === 'admin');

  /**
   * Signal de solo lectura que expone la información del usuario actual.
   * Permite acceso reactivo al estado del usuario sin permitir modificaciones directas.
   *
   * @signal
   * @readonly
   * @returns {Signal<User | null>} Usuario actual de forma inmutable
   *
   * @example
   * ```typescript
   * const authService = inject(Auth);
   * const user = authService.user();
   *
   * if (user) {
   *   console.log(`Bienvenido, ${user.firstName} ${user.lastName}`);
   * }
   *
   * // En template
   * @if (authService.user(); as user) {
   *   <span>{{ user.firstName }} ({{ user.email }})</span>
   * }
   * ```
   */
  user = this.currentUser.asReadonly();

  constructor() {
    // Cargar token del localStorage al iniciar
    this.loadTokenFromStorage();
  }

  login(credentials: LoginDto): Observable<any> {
    return this.api.post<any>('/auth/login', credentials).pipe(
      tap((response) => {
        this.token.set(response.token);
        this.currentUser.set(response.user);
        localStorage.setItem('token', response.token);
        localStorage.setItem('user', JSON.stringify(response.user));
      })
    );
  }

  register(data: RegisterDto): Observable<any> {
    return this.api.post<any>('/auth/register', data).pipe(
      tap((response) => {
        this.token.set(response.token);
        this.currentUser.set(response.user);
        localStorage.setItem('token', response.token);
        localStorage.setItem('user', JSON.stringify(response.user));
      })
    );
  }

  logout(): void {
    this.token.set(null);
    this.currentUser.set(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.router.navigate(['/login']);
  }

  getProfile(): Observable<User> {
    return this.api
      .get<User>('/auth/profile')
      .pipe(tap((user) => this.currentUser.set(user)));
  }

  private loadTokenFromStorage(): void {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');

    if (token && userStr) {
      try {
        const user = JSON.parse(userStr);
        this.token.set(token);
        this.currentUser.set(user);
      } catch (e) {
        console.error('Error loading auth data:', e);
        this.logout();
      }
    }
  }

  getToken(): string | null {
    return this.token();
  }
}

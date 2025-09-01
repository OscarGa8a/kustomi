import { TestBed } from '@angular/core/testing';
import { FabricCanvas } from './fabric-canvas';

describe('FabricCanvas', () => {
  let service: FabricCanvas;
  let mockCanvasElement: HTMLCanvasElement;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(FabricCanvas);

    // Create mock canvas element
    mockCanvasElement = document.createElement('canvas');
    mockCanvasElement.width = 800;
    mockCanvasElement.height = 600;
    document.body.appendChild(mockCanvasElement);
  });

  afterEach(() => {
    // Cleanup after each test
    service.dispose();
    if (mockCanvasElement.parentNode) {
      mockCanvasElement.parentNode.removeChild(mockCanvasElement);
    }
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should initialize with default state', () => {
    expect(service.isReady()).toBe(false);
    expect(service.canvas()).toBeNull();
    expect(service.selectedObject()).toBeNull();
    expect(service.hasSelection()).toBe(false);

    const initialState = service.canvasState();
    expect(initialState).toEqual({
      width: 800,
      height: 600,
      backgroundColor: '#ffffff',
      zoom: 1,
    });
  });

  describe('Canvas Initialization', () => {
    it('should initialize canvas with default config', () => {
      service.initializeCanvas(mockCanvasElement);

      expect(service.isReady()).toBe(true);
      expect(service.canvas()).toBeTruthy();

      const state = service.canvasState();
      expect(state.width).toBe(800);
      expect(state.height).toBe(600);
      expect(state.backgroundColor).toBe('#ffffff');
    });

    it('should initialize canvas with custom config', () => {
      const config = {
        width: 1200,
        height: 800,
        backgroundColor: '#f0f0f0',
        selection: false,
      };

      service.initializeCanvas(mockCanvasElement, config);

      expect(service.isReady()).toBe(true);
      const state = service.canvasState();
      expect(state.width).toBe(1200);
      expect(state.height).toBe(800);
      expect(state.backgroundColor).toBe('#f0f0f0');
    });
  });

  describe('Object Management', () => {
    beforeEach(() => {
      service.initializeCanvas(mockCanvasElement);
    });

    it('should add text to canvas', () => {
      const result = service.addText('Hello World');

      expect(result).toBeTruthy();
      expect(service.selectedObject()).toBeTruthy();
    });

    it('should add rectangle to canvas', () => {
      const result = service.addRectangle();

      expect(result).toBeTruthy();
      expect(service.selectedObject()).toBeTruthy();
    });

    it('should add circle to canvas', () => {
      const result = service.addCircle();

      expect(result).toBeTruthy();
      expect(service.selectedObject()).toBeTruthy();
    });

    it('should return null when adding objects without initialized canvas', () => {
      service.dispose();

      expect(service.addText('test')).toBeNull();
      expect(service.addRectangle()).toBeNull();
      expect(service.addCircle()).toBeNull();
    });

    it('should clear canvas', () => {
      service.addText('test');
      expect(service.selectedObject()).toBeTruthy();

      service.clearCanvas();
      expect(service.selectedObject()).toBeNull();
    });
  });

  describe('Canvas Properties', () => {
    beforeEach(() => {
      service.initializeCanvas(mockCanvasElement);
    });

    it('should set background color', () => {
      service.setBackgroundColor('#ff0000');

      expect(service.canvasState().backgroundColor).toBe('#ff0000');
    });

    it('should set canvas dimensions', () => {
      service.setCanvasDimensions(1200, 800);

      const state = service.canvasState();
      expect(state.width).toBe(1200);
      expect(state.height).toBe(800);
    });

    it('should set zoom level', () => {
      service.setZoom(1.5);

      expect(service.canvasState().zoom).toBe(1.5);
    });
  });

  describe('Import/Export', () => {
    beforeEach(() => {
      service.initializeCanvas(mockCanvasElement);
    });

    it('should export canvas to JSON', () => {
      const result = service.exportToJSON();

      expect(result).toBeTruthy();
      expect(typeof result).toBe('string');
    });

    it('should return null when exporting without canvas', () => {
      service.dispose();

      expect(service.exportToJSON()).toBeNull();
    });

    it('should export canvas to image', () => {
      const result = service.exportToImage('png', 0.8);

      expect(result).toBeTruthy();
      expect(typeof result).toBe('string');
      expect(result).toContain('data:image/png');
    });

    it('should export canvas to JPEG', () => {
      const result = service.exportToImage('jpeg', 0.7);

      expect(result).toBeTruthy();
      expect(typeof result).toBe('string');
    });
  });

  describe('Cleanup', () => {
    it('should dispose canvas properly', () => {
      service.initializeCanvas(mockCanvasElement);
      expect(service.isReady()).toBe(true);

      service.dispose();

      expect(service.canvas()).toBeNull();
      expect(service.isReady()).toBe(false);
      expect(service.selectedObject()).toBeNull();
    });
  });
});

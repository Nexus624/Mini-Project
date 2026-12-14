/**
 * Header pin tables for the development boards in the library.
 *
 * The tables follow the printed pinout of the real board, so the silkscreen in
 * the 3D model and the Inspector show the same names. Only the pins listed in
 * the component spec are wired into the simulation; the remaining header pins
 * are physical pins of the reference board and are reported as such.
 */

export type BoardPinFunction = "power" | "ground" | "digital" | "analog" | "input" | "control";

export interface BoardPin {
  /** Silkscreen name, exactly as printed on the board. */
  name: string;
  /** Short capability text shown in the tooltip and the Inspector. */
  fn: string;
  kind: BoardPinFunction;
}

/** ESP32-DevKitC V4, header J2 (19 pins, 3V3 at the antenna end). */
export const ESP32_J2: BoardPin[] = [
  { name: "3V3", fn: "3.3 V supply from the on-board regulator", kind: "power" },
  { name: "EN", fn: "CHIP_PU — reset, active low", kind: "control" },
  { name: "VP", fn: "GPIO36 · ADC1_CH0 · input only", kind: "input" },
  { name: "VN", fn: "GPIO39 · ADC1_CH3 · input only", kind: "input" },
  { name: "IO34", fn: "GPIO34 · ADC1_CH6 · input only", kind: "input" },
  { name: "IO35", fn: "GPIO35 · ADC1_CH7 · input only", kind: "input" },
  { name: "IO32", fn: "GPIO32 · ADC1_CH4 · touch · PWM", kind: "digital" },
  { name: "IO33", fn: "GPIO33 · ADC1_CH5 · touch · PWM", kind: "digital" },
  { name: "IO25", fn: "GPIO25 · ADC2_CH8 · DAC1", kind: "digital" },
  { name: "IO26", fn: "GPIO26 · ADC2_CH9 · DAC2", kind: "digital" },
  { name: "IO27", fn: "GPIO27 · ADC2_CH7 · touch", kind: "digital" },
  { name: "IO14", fn: "GPIO14 · ADC2_CH6 · touch · PWM", kind: "digital" },
  { name: "IO12", fn: "GPIO12 · ADC2_CH5 · touch · strapping pin", kind: "digital" },
  { name: "GND", fn: "Ground", kind: "ground" },
  { name: "IO13", fn: "GPIO13 · ADC2_CH4 · touch · PWM", kind: "digital" },
  { name: "D2", fn: "GPIO9 · SPI flash D2 (do not drive)", kind: "digital" },
  { name: "D3", fn: "GPIO10 · SPI flash D3 (do not drive)", kind: "digital" },
  { name: "CMD", fn: "GPIO11 · SPI flash CMD (do not drive)", kind: "digital" },
  { name: "5V", fn: "5 V input from USB or an external supply", kind: "power" },
];

/** ESP32-DevKitC V4, header J3 (19 pins, GND first). */
export const ESP32_J3: BoardPin[] = [
  { name: "GND", fn: "Ground", kind: "ground" },
  { name: "IO23", fn: "GPIO23 · SPI MOSI", kind: "digital" },
  { name: "IO22", fn: "GPIO22 · I2C SCL", kind: "digital" },
  { name: "TX", fn: "GPIO1 · U0TXD · serial transmit", kind: "digital" },
  { name: "RX", fn: "GPIO3 · U0RXD · serial receive", kind: "digital" },
  { name: "IO21", fn: "GPIO21 · I2C SDA", kind: "digital" },
  { name: "GND", fn: "Ground", kind: "ground" },
  { name: "IO19", fn: "GPIO19 · SPI MISO", kind: "digital" },
  { name: "IO18", fn: "GPIO18 · SPI CLK · PWM", kind: "digital" },
  { name: "IO5", fn: "GPIO5 · PWM · strapping pin", kind: "digital" },
  { name: "IO17", fn: "GPIO17 · U2TXD", kind: "digital" },
  { name: "IO16", fn: "GPIO16 · U2RXD", kind: "digital" },
  { name: "IO4", fn: "GPIO4 · ADC2_CH0 · touch · PWM", kind: "digital" },
  { name: "IO0", fn: "GPIO0 · boot mode strapping", kind: "control" },
  { name: "IO2", fn: "GPIO2 · ADC2_CH2 · touch · on-board LED", kind: "digital" },
  { name: "IO15", fn: "GPIO15 · ADC2_CH3 · touch · strapping pin", kind: "digital" },
  { name: "D1", fn: "GPIO8 · SPI flash D1 (do not drive)", kind: "digital" },
  { name: "D0", fn: "GPIO7 · SPI flash D0 (do not drive)", kind: "digital" },
  { name: "CLK", fn: "GPIO6 · SPI flash CLK (do not drive)", kind: "digital" },
];

export const ESP32_BOARD_NAME = "ESP32-DevKitC V4";
export const ESP32_HEADER_PINS = [...ESP32_J2, ...ESP32_J3];

/** Arduino Uno R3: digital block A (pin 13 ... SCL). */
export const UNO_DIGITAL_A: BoardPin[] = [
  { name: "SCL", fn: "I2C clock, also digital 21 of the ATmega328P", kind: "digital" },
  { name: "SDA", fn: "I2C data, also digital 20", kind: "digital" },
  { name: "AREF", fn: "Analog reference input", kind: "control" },
  { name: "GND", fn: "Ground", kind: "ground" },
  { name: "13", fn: "Digital 13 · on-board LED · SPI SCK", kind: "digital" },
  { name: "12", fn: "Digital 12 · SPI MISO", kind: "digital" },
  { name: "11", fn: "Digital 11 · PWM · SPI MOSI", kind: "digital" },
  { name: "10", fn: "Digital 10 · PWM · SPI SS", kind: "digital" },
  { name: "9", fn: "Digital 9 · PWM", kind: "digital" },
  { name: "8", fn: "Digital 8", kind: "digital" },
];

/** Arduino Uno R3: digital block B (pin 7 ... 0). */
export const UNO_DIGITAL_B: BoardPin[] = [
  { name: "7", fn: "Digital 7", kind: "digital" },
  { name: "6", fn: "Digital 6 · PWM", kind: "digital" },
  { name: "5", fn: "Digital 5 · PWM", kind: "digital" },
  { name: "4", fn: "Digital 4", kind: "digital" },
  { name: "3", fn: "Digital 3 · PWM · interrupt", kind: "digital" },
  { name: "2", fn: "Digital 2 · interrupt", kind: "digital" },
  { name: "1", fn: "Digital 1 · TX", kind: "digital" },
  { name: "0", fn: "Digital 0 · RX", kind: "digital" },
];

/** Arduino Uno R3: power header. */
export const UNO_POWER: BoardPin[] = [
  { name: "IOREF", fn: "Logic reference voltage of the board", kind: "control" },
  { name: "RESET", fn: "Reset line, active low", kind: "control" },
  { name: "3V3", fn: "3.3 V output from the FTDI bridge, 50 mA", kind: "power" },
  { name: "5V", fn: "5 V regulated output", kind: "power" },
  { name: "GND", fn: "Ground", kind: "ground" },
  { name: "GND", fn: "Ground", kind: "ground" },
  { name: "VIN", fn: "External supply input, 7–12 V", kind: "power" },
];

/** Arduino Uno R3: analog input header. */
export const UNO_ANALOG: BoardPin[] = [
  { name: "A0", fn: "Analog input 0 · ADC channel 0", kind: "analog" },
  { name: "A1", fn: "Analog input 1 · ADC channel 1", kind: "analog" },
  { name: "A2", fn: "Analog input 2 · ADC channel 2", kind: "analog" },
  { name: "A3", fn: "Analog input 3 · ADC channel 3", kind: "analog" },
  { name: "A4", fn: "Analog input 4 · also I2C SDA", kind: "analog" },
  { name: "A5", fn: "Analog input 5 · also I2C SCL", kind: "analog" },
];

export const UNO_BOARD_NAME = "Arduino Uno R3";
export const UNO_HEADER_PINS = [...UNO_DIGITAL_A, ...UNO_DIGITAL_B, ...UNO_POWER, ...UNO_ANALOG];

/** Header pin table for a component spec, or null for a normal part. */
export function boardPinTable(specId: string): { model: string; pins: BoardPin[] } | null {
  if (specId === "esp32") return { model: ESP32_BOARD_NAME, pins: ESP32_HEADER_PINS };
  if (specId === "arduino") return { model: UNO_BOARD_NAME, pins: UNO_HEADER_PINS };
  return null;
}

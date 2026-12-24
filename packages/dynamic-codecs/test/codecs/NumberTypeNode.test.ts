import { numberTypeNode, sizePrefixTypeNode, stringTypeNode } from '@codama/nodes';
import { expect, test } from 'vitest';

import { getNodeCodec } from '../../src';
import { hex } from '../_setup';

test('u8', () => {
    const codec = getNodeCodec([numberTypeNode('u8')]);
    expect(codec.encode(42)).toStrictEqual(hex('2a'));
    expect(codec.decode(hex('2a'))).toBe(42);
});

test('u16', () => {
    const codec = getNodeCodec([numberTypeNode('u16')]);
    expect(codec.encode(42)).toStrictEqual(hex('2a00'));
    expect(codec.decode(hex('2a00'))).toBe(42);
});

test('u32', () => {
    const codec = getNodeCodec([numberTypeNode('u32')]);
    expect(codec.encode(42)).toStrictEqual(hex('2a000000'));
    expect(codec.decode(hex('2a000000'))).toBe(42);
});

test('u64', () => {
    const codec = getNodeCodec([numberTypeNode('u64')]);
    expect(codec.encode(42)).toStrictEqual(hex('2a00000000000000'));
    expect(codec.decode(hex('2a00000000000000'))).toBe(42n);
});

test('u128', () => {
    const codec = getNodeCodec([numberTypeNode('u128')]);
    expect(codec.encode(42)).toStrictEqual(hex('2a000000000000000000000000000000'));
    expect(codec.decode(hex('2a000000000000000000000000000000'))).toBe(42n);
});

test('i8', () => {
    const codec = getNodeCodec([numberTypeNode('i8')]);
    expect(codec.encode(-42)).toStrictEqual(hex('d6'));
    expect(codec.decode(hex('d6'))).toBe(-42);
});

test('i16', () => {
    const codec = getNodeCodec([numberTypeNode('i16')]);
    expect(codec.encode(-42)).toStrictEqual(hex('d6ff'));
    expect(codec.decode(hex('d6ff'))).toBe(-42);
});

test('i32', () => {
    const codec = getNodeCodec([numberTypeNode('i32')]);
    expect(codec.encode(-42)).toStrictEqual(hex('d6ffffff'));
    expect(codec.decode(hex('d6ffffff'))).toBe(-42);
});

test('i64', () => {
    const codec = getNodeCodec([numberTypeNode('i64')]);
    expect(codec.encode(-42)).toStrictEqual(hex('d6ffffffffffffff'));
    expect(codec.decode(hex('d6ffffffffffffff'))).toBe(-42n);
});

test('i128', () => {
    const codec = getNodeCodec([numberTypeNode('i128')]);
    expect(codec.encode(-42)).toStrictEqual(hex('d6ffffffffffffffffffffffffffffff'));
    expect(codec.decode(hex('d6ffffffffffffffffffffffffffffff'))).toBe(-42n);
});

test('f32', () => {
    const codec = getNodeCodec([numberTypeNode('f32')]);
    expect(codec.encode(1.5)).toStrictEqual(hex('0000c03f'));
    expect(codec.decode(hex('0000c03f'))).toBe(1.5);
});

test('f64', () => {
    const codec = getNodeCodec([numberTypeNode('f64')]);
    expect(codec.encode(1.5)).toStrictEqual(hex('000000000000f83f'));
    expect(codec.decode(hex('000000000000f83f'))).toBe(1.5);
});

test('shortU16', () => {
    const codec = getNodeCodec([numberTypeNode('shortU16')]);
    expect(codec.encode(42)).toStrictEqual(hex('2a'));
    expect(codec.decode(hex('2a'))).toBe(42);
    expect(codec.encode(128)).toStrictEqual(hex('8001'));
    expect(codec.decode(hex('8001'))).toBe(128);
});

test('big-endian', () => {
    const u16 = getNodeCodec([numberTypeNode('u16', 'be')]);
    expect(u16.encode(42)).toStrictEqual(hex('002a'));
    expect(u16.decode(hex('002a'))).toBe(42);

    const u64 = getNodeCodec([numberTypeNode('u64', 'be')]);
    expect(u64.encode(42)).toStrictEqual(hex('000000000000002a'));
    expect(u64.decode(hex('000000000000002a'))).toBe(42n);

    const i64 = getNodeCodec([numberTypeNode('i64', 'be')]);
    expect(i64.encode(-42)).toStrictEqual(hex('ffffffffffffffd6'));
    expect(i64.decode(hex('ffffffffffffffd6'))).toBe(-42n);

    const f32 = getNodeCodec([numberTypeNode('f32', 'be')]);
    expect(f32.encode(1.5)).toStrictEqual(hex('3fc00000'));
    expect(f32.decode(hex('3fc00000'))).toBe(1.5);
});

test('big-endian single-byte and variable-size formats', () => {
    const u8 = getNodeCodec([numberTypeNode('u8', 'be')]);
    expect(u8.encode(42)).toStrictEqual(hex('2a'));
    expect(u8.decode(hex('2a'))).toBe(42);

    const shortU16 = getNodeCodec([numberTypeNode('shortU16', 'be')]);
    expect(shortU16.encode(128)).toStrictEqual(hex('8001'));
    expect(shortU16.decode(hex('8001'))).toBe(128);
});

test('big-endian size prefix', () => {
    const codec = getNodeCodec([sizePrefixTypeNode(stringTypeNode('utf8'), numberTypeNode('u32', 'be'))]);
    expect(codec.encode('Hi')).toStrictEqual(hex('000000024869'));
    expect(codec.decode(hex('000000024869'))).toBe('Hi');
});

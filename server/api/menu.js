/**
 * This file provides API endpoints and functionality for menu services.
 * 
 * Author: Henry Hoover
 */

//manages connection to the database
import { pool } from '../db/pool.js';

// Handles menu-related routes (drinks, toppings, etc.)
export async function handleMenu(req, res) {
  const { url, method } = req;
//routes calls to the correct functions
export function handleMenu(req, res) {
  const { url } = req;

  if (method !== 'GET') {
    res.writeHead(405, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Method Not Allowed' }));
    return;
  }

  try {
    // Get all menu items (drinks)
    if (url.endsWith('/menu') || url.endsWith('/items') || url === '/api/menu') {
      const { rows } = await pool.query('SELECT * FROM MenuItem ORDER BY id');
//returns all MenuItems from the database
export async function getMenuItems(req, res) {
  if (req.method === 'GET') {
    try {
      const { rows } = await pool.query('SELECT * FROM MenuItem ORDER BY id ASC');
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(rows));
      return;
    }

    // Get all toppings/add-ons
    if (url.endsWith('/toppings') || url.endsWith('/addons')) {
      const { rows } = await pool.query('SELECT * FROM Topping ORDER BY id');
//returns all toppings from the database
export async function getToppings(req, res) {
  if (req.method === 'GET') {
    try {
      const { rows } = await pool.query('SELECT * FROM Topping ORDER BY id ASC');
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(rows));
      return;
    }

    // Unknown menu route
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Menu endpoint not found' }));
  } catch (err) {
    console.error('Error handling menu request:', err);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Failed to load menu data.' }));
  }
}

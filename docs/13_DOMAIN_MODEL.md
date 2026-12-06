# Domain Model

## Purpose

Office Craft is not a generic CRUD application.

It is an operational office platform.

The application models how an organization works rather than merely storing
records.

Every feature should represent a business capability.

---

## Core Domains

The application revolves around several major domains.

Authentication

↓

Identity

↓

Authorization

↓

Organization

↓

Operations

↓

Administration

↓

Reporting

Each domain should remain loosely coupled.

---

## Identity Domain

Responsible for

Users

Authentication

Sessions

Profile

Preferences

Identity answers

Who is using the system?

---

## Authorization Domain

Responsible for

Roles

Permissions

Access Control

Menus

Protected Features

Authorization answers

What may the user do?

---

## Organization Domain

Responsible for

Employees

Departments

Positions

Units

Hierarchy

The organization defines where a user belongs.

---

## Administration Domain

Responsible for

Reference Data

Master Data

System Configuration

Lookup Tables

Administration should expose configuration rather than business workflows.

---

## Operational Domain

Responsible for

Daily office activities.

Examples

Requests

Approvals

Submissions

Assignments

Tracking

Future workflow modules should integrate here.

---

## Bookable Resources

`resources.type` is `room`, `car`, `bike`, or `equipment`. Equipment covers items such as projectors, projector screens, and DSLR cameras. It uses `location` and has no capacity, license plate, or fuel type.

Equipment that is Barang Milik Negara (BMN) sets `requiresLoanDocument`, and `loanReturnRequired` says whether it must be returned. A booking of a no-return BMN item has `noReturn: true`.

Asset colors come from the type only (`RESOURCE_TYPE_COLOR` and `RESOURCE_TYPE_ICON` in `src/lib/colors.ts`), so a color always means the same kind of asset. Individual assets are told apart by name and icon. The `resources.color` column is no longer used.

---

## Reporting Domain

Responsible for

Dashboard

Metrics

Statistics

Exports

Reports

Analytics

Reports should consume operational data.

They should not become operational data.

---

## Shared Infrastructure

Every domain shares

Authentication

Navigation

Permission System

API Client

Layouts

Notifications

Utilities

No feature should reimplement shared infrastructure.
"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { X } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";


export default function ServerSideTable({
  columns,
  data,
  pagination,
  showSearch,
  filters = {},
  onFilterChange,
  onSortChange,
  onPageChange,
  currentUserId,
  filtersSlot,
  urlSyncKeys,
  filterValues,
  showRowSelection = false,
  selectedRows,
  onSelectionChange,
  onSearchChange,
  searchValue: externalSearchValue,
  onFilteredDataChange,
  searchFields = ["name", "email", "contactName", "buyerName", "offerNo", "closingNo", "portal", "status", "leadStatus"],
  searchPlaceholder,
  isLoading = false,
  onResetFilters,
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const roleFilterFromUrl = searchParams.get("role") || "";
  const roleFilter = roleFilterFromUrl || "all";
  const page = pagination?.page || 1;
  const perPage = pagination?.per_page || 10;

  // Store table data 
  const [tableData, setTableData] = React.useState(() => {
    return Array.isArray(data) ? data : [];
  });

  const isFirstRender = React.useRef(true);

  React.useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    // sync filterValues to URL as before
  }, [filterValues, urlSyncKeys, router]);

  React.useEffect(() => {
    const newData = Array.isArray(data) ? data : [];
    setTableData(newData);
  }, [data]);

  // URL sync effect: when filterValues (and optional search) change, reflect allowed keys into the query string.
  React.useEffect(() => {
    if (!urlSyncKeys || !Array.isArray(urlSyncKeys) || !filterValues) return;

    const current = typeof window !== "undefined" ? window.location.search.slice(1) : "";
    const params = new URLSearchParams(current);

    Object.entries(filterValues).forEach(([key, val]) => {
      if (!urlSyncKeys.includes(key)) return;
      if (val === undefined || val === null || val === "" || val === "all") params.delete(key);
      else params.set(key, String(val));
    });

    if (urlSyncKeys.includes("search") && externalSearchValue !== undefined) {
      if (externalSearchValue === "" || externalSearchValue === null) params.delete("search");
      else params.set("search", String(externalSearchValue));
    }

    const next = params.toString();
    if (next !== current) {
      const pathname = typeof window !== "undefined" ? window.location.pathname : "";
      router.replace(next ? `${pathname}?${next}` : pathname, { scroll: false });
    }
  }, [filterValues, urlSyncKeys, router, externalSearchValue]);

  // Initialize sorting - start with empty, will be set based on available columns
  const [sorting, setSorting] = React.useState([]);

  // Set initial sorting based on available columns
  React.useEffect(() => {
    if (!columns || columns.length === 0) return;

    // If sorting is already set and valid, don't change it
    if (sorting.length > 0) {
      const currentSortId = sorting[0]?.id;
      const hasValidSort = columns.some(col => {
        const key = col.accessorKey || col.id;
        return key === currentSortId;
      });
      if (hasValidSort) return;
    }

    // Check if columns have a 'name' column
    const hasNameColumn = columns.some(col => col.accessorKey === "createdAt" || col.id === "createdAt");
    if (hasNameColumn) {
      setSorting([{ id: "createdAt", desc: true }]);
      return;
    }

    // If no name column, try to find the first sortable column (skip select column)
    const firstSortableColumn = columns.find(col => {
      const key = col.accessorKey || col.id;
      return key && key !== "select";
    });
    if (firstSortableColumn) {
      const sortKey = firstSortableColumn.accessorKey || firstSortableColumn.id;
      setSorting([{ id: sortKey, desc: false }]);
    }
  }, [columns]); // Only depend on columns, not sorting to avoid loops

  const [rowSelection, setRowSelection] = React.useState({});
  const isControlledSelection = showRowSelection && Array.isArray(selectedRows);
  const rowSelectionFromProp = React.useMemo(() => {
    if (!isControlledSelection || !selectedRows?.length) return {};
    return selectedRows.reduce((acc, row) => {
      const id = row?.id != null ? String(row.id) : null;
      if (id) acc[id] = true;
      return acc;
    }, {});
  }, [isControlledSelection, selectedRows]);
  const roleOptions = filters.roleOptions || [];
  const [internalSearchValue, setInternalSearchValue] = React.useState("");

  // Use external search value if provided, otherwise use internal state
  // For server-side search, we need local state to allow typing freely
  const [localSearchValue, setLocalSearchValue] = React.useState(externalSearchValue || "");

  // Sync local search value when external value changes (e.g., from URL)
  React.useEffect(() => {
    if (externalSearchValue !== undefined) {
      setLocalSearchValue(externalSearchValue);
    }
  }, [externalSearchValue]);

  const searchValue = externalSearchValue !== undefined ? externalSearchValue : internalSearchValue;
  const setSearchValue = onSearchChange || setInternalSearchValue;

  // Filter and sort data client-side using state
  const filteredAndSortedData = React.useMemo(() => {
    // First, filter by search
    let filtered = tableData;
    if (searchValue.trim()) {
      const searchLower = searchValue.toLowerCase();
      filtered = tableData.filter((item) => {
        // Search across all specified fields
        return searchFields.some((field) => {
          let value = item[field];

          // Handle nested objects
          if (field === "role" || field === "roles") {
            value = item.roles?.name ||
              (item.role && typeof item.role === 'object' ? item.role.name : null) ||
              item.roleName || "";
          } else if (field === "contact" || field === "buyer") {
            value = item[field]?.name || "";
          }

          // Convert to string and check if it includes search term
          const valueStr = (value || "").toString().toLowerCase();
          return valueStr.includes(searchLower);
        });
      });
    }


    // Sort the filtered data
    if (sorting.length > 0) {
      const sort = sorting[0];
      filtered = [...filtered].sort((a, b) => {
        let aValue = a[sort.id];
        let bValue = b[sort.id];


        if (sort.id === "role") {

          aValue = a.roles?.name ||
            (a.role && typeof a.role === 'object' ? a.role.name : null) ||
            a.roleName || "";
          bValue = b.roles?.name ||
            (b.role && typeof b.role === 'object' ? b.role.name : null) ||
            b.roleName || "";
        } else if (sort.id === "createdAt") {
          aValue = a.createdAt || a.created_at || a.createdAt || "";
          bValue = b.createdAt || b.created_at || b.createdAt || "";
        } else if (sort.id === "lastLogin") {
          aValue = a.lastLogin || a.last_login || "";
          bValue = b.lastLogin || b.last_login || "";
        }

        // Convert to string for comparison
        aValue = (aValue || "").toString().toLowerCase();
        bValue = (bValue || "").toString().toLowerCase();

        if (aValue < bValue) return sort.desc ? 1 : -1;
        if (aValue > bValue) return sort.desc ? -1 : 1;
        return 0;
      });
    }

    return filtered;
  }, [tableData, searchValue, sorting, searchFields]);

  // Only notify if search is active and we have filtered data
  React.useEffect(() => {
    if (onFilteredDataChange && searchValue.trim()) {
      // Use a small delay to ensure filtering is complete
      const timeoutId = setTimeout(() => {
        onFilteredDataChange(filteredAndSortedData);
      }, 100);
      return () => clearTimeout(timeoutId);
    }
  }, [filteredAndSortedData, searchValue, onFilteredDataChange]);

  const handleRoleFilterChange = (value) => {
    // Convert "all" to empty string for API 
    onFilterChange({ role: value === "all" ? "" : value });
  };

  const handleSortChange = (columnId, order) => {
    setSorting([{ id: columnId, desc: order === "desc" }]);
  };

  const handleResetFilters = () => {
    if (onResetFilters) {
      onResetFilters();
      return;
    }

    if (onSearchChange) {
      setLocalSearchValue("");
      onSearchChange("");
    } else {
      setSearchValue("");
    }

    setSorting([{ id: "name", desc: false }]);

    if (typeof onFilterChange === "function") {
      onFilterChange({ role: "all" });
    }
  };





  // Inject selection column at the beginning (optional)
  const selectionColumn = React.useMemo(() => ({
    id: "select",
    enableHiding: false,
    enableSorting: false,
    header: ({ table }) => (
      <Checkbox
        checked={table.getIsAllRowsSelected()}
        onCheckedChange={(v) => table.toggleAllRowsSelected(!!v)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(v) => row.toggleSelected(!!v)}
        aria-label="Select row"
      />
    ),
  }), []);

  const tableColumns = React.useMemo(
    () => (showRowSelection ? [selectionColumn, ...columns] : columns),
    [selectionColumn, columns, showRowSelection]
  );

  // Determine if we should use client-side filtering or server-side
  // If onSearchChange is provided, it means server-side search
  const useServerSideSearch = !!onSearchChange;
  const dataToUse = useServerSideSearch ? data : filteredAndSortedData;

  const handleRowSelectionChange = React.useCallback(
    (updater) => {
      if (!showRowSelection) return;
      if (isControlledSelection) {
        const next = typeof updater === "function" ? updater(rowSelectionFromProp) : updater;
        const selectedRowsArray = (dataToUse || []).filter((row) => next[String(row?.id)] === true);
        onSelectionChange?.(selectedRowsArray);
      } else {
        setRowSelection(updater);
      }
    },
    [showRowSelection, isControlledSelection, rowSelectionFromProp, dataToUse, onSelectionChange]
  );

  const table = useReactTable({
    data: dataToUse, // Use filtered and sorted data for client-side, raw data for server-side
    columns: tableColumns,
    getRowId: (row) => row.id?.toString(),
    state: {
      sorting: sorting.length > 0 ? sorting : [], // Only set sorting if we have valid columns
      ...(showRowSelection ? { rowSelection: isControlledSelection ? rowSelectionFromProp : rowSelection } : {}),
    },
    onSortingChange: setSorting,
    ...(showRowSelection ? { onRowSelectionChange: handleRowSelectionChange } : {}),
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(), // Client-side sorting always enabled
    manualPagination: true,
    manualFiltering: useServerSideSearch, // Disable client-side filtering if using server-side search
    enableRowSelection: true,
    pageCount: pagination?.total_pages || 1
  });

  // Check if filters are applied - for server-side search, check both external and local values
  // This ensures the button hides immediately when search is cleared
  const currentSearch = onSearchChange
    ? (externalSearchValue || localSearchValue)
    : (externalSearchValue !== undefined ? externalSearchValue : searchValue);
  const hasFilters = (showSearch && currentSearch && currentSearch.trim()) || (roleFilter && roleFilter !== "all");

  // Notify parent about selection changes
  React.useEffect(() => {
    if (!showRowSelection || !onSelectionChange) return;
    const rows = table.getSelectedRowModel().flatRows.map((r) => r.original);
    onSelectionChange(rows);
  }, [rowSelection, showRowSelection, onSelectionChange, table]);


  return (
    <div className="w-full space-y-4">
      {/* FILTER BAR */}
      <div className={`flex items-center gap-2 ${showSearch ? '' : 'mb-0'}`}>
        {/* Search Input - Real-time onChange */}
        {showSearch && (
          <Input
            placeholder={searchPlaceholder ?? "Search..."}
            value={onSearchChange ? localSearchValue : (externalSearchValue !== undefined ? externalSearchValue : searchValue)}
            onChange={(e) => {
              const value = e.target.value;
              if (onSearchChange) {
                // Server-side search - update local state immediately for typing
                setLocalSearchValue(value);

                // Debounce the API call
                // Only make API call if search has at least 3 characters or is empty (to clear search)
                if (window.searchTimeout) {
                  clearTimeout(window.searchTimeout);
                }
                window.searchTimeout = setTimeout(() => {
                  // Only call API if search is empty (to clear) or has at least 3 characters
                  if (value.length === 0 || value.length >= 3) {
                    onSearchChange(value);
                  }
                }, 500);
              } else {
                // Client-side search
                setSearchValue(value);
              }
            }}
            className="max-w-sm bg-white"
          />
        )}
        {/* Role Filter */}
        {roleOptions.length > 0 && (
          <Select value={roleFilter || "all"} onValueChange={handleRoleFilterChange}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by Role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Roles</SelectItem>
              {roleOptions
                .filter((role) => role.value && role.value.trim() !== "")
                .map((role) => (
                  <SelectItem key={role.value} value={role.value}>
                    {role.label}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        )}

        {filtersSlot}

        {/* Sort Dropdown - Client Side */}
        {filters.sortOptions && filters.sortOptions.length > 0 && (
          <Select
            value={sorting.length > 0 ? `${sorting[0].id}-${sorting[0].desc ? "desc" : "asc"}` : ""}
            onValueChange={(value) => {
              const [col, order] = value.split("-");
              handleSortChange(col, order);
            }}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              {filters.sortOptions.map((option) => (
                <React.Fragment key={option.value}>
                  <SelectItem value={`${option.value}-asc`}>
                    {option.label} (A-Z)
                  </SelectItem>
                  <SelectItem value={`${option.value}-desc`}>
                    {option.label} (Z-A)
                  </SelectItem>
                </React.Fragment>
              ))}
            </SelectContent>
          </Select>
        )}

        {/* Reset Filters Button */}
        {/* {hasFilters && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleResetFilters}
            className="gap-2"
          >
            <X className="h-4 w-4" />
            Reset Filters
          </Button>
        )} */}

        {/* Column Visibility */}
        {/* <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="ml-auto">
              <Columns className="h-4 w-4" />
              <span className="hidden md:inline ml-2">Columns</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {table
              .getAllColumns()
              .filter((column) => column.getCanHide())
              .map((column) => (
                <DropdownMenuCheckboxItem
                  key={column.id}
                  className="capitalize"
                  checked={column.getIsVisible()}
                  onCheckedChange={(value) => column.toggleVisibility(value)}
                >
                  {column.id}
                </DropdownMenuCheckboxItem>
              ))}
          </DropdownMenuContent>
        </DropdownMenu> */}
      </div>

      {/* TABLE */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={tableColumns.length} className="h-24 text-center">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                    <p className="text-sm text-muted-foreground">Loading...</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, {
                        ...cell.getContext(),
                        currentUserId
                      })}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={tableColumns.length} className="h-24 text-center">
                  No results found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* PAGINATION */}
      {pagination && pagination.total > 8 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            {searchValue ? (
              <>Showing {filteredAndSortedData.length} of {pagination.total} users (filtered)</>
            ) : (
              <>Showing {((page - 1) * perPage) + 1} to {Math.min(page * perPage, pagination.total)} of {pagination.total} users</>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => onPageChange?.(page - 1)}
              disabled={page <= 1}
            >
              Previous
            </Button>
            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(pagination.total_pages, 8) }).map((_, index) => {
                const pageNum = index + 1;
                const isActive = page === pageNum;
                return (
                  <Button
                    type="button"
                    key={pageNum}
                    size="sm"
                    variant={isActive ? "default" : "outline"}
                    onClick={() => onPageChange?.(pageNum)}
                  >
                    {pageNum}
                  </Button>
                );
              })}
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => onPageChange?.(page + 1)}
              disabled={page >= pagination.total_pages}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

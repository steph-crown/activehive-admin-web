import * as React from "react";
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  IconChevronDown,
  IconChevronLeft,
  IconChevronRight,
  IconChevronsLeft,
  IconChevronsRight,
  IconChevronUp,
  IconGripVertical,
  IconLayoutColumns,
} from "@tabler/icons-react";
import {
  type ColumnDef,
  type ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  type Row,
  type SortingState,
  useReactTable,
  type VisibilityState,
} from "@tanstack/react-table";

import { rowMatchesSearch } from "@/lib/table-filters";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type DataTableProps<TData> = {
  data: TData[];
  columns: ColumnDef<TData>[];
  enableDrag?: boolean;
  enableSelection?: boolean;
  getRowId?: (row: TData) => string;
  renderToolbar?: () => React.ReactNode;
  isLoading?: boolean;
  searchQuery?: string;
  emptyMessage?: string;
  /**
   * Controlled pagination. When both pageIndex and onPageChange are provided
   * the table renders a pagination footer and delegates all navigation to the parent.
   * pageCount is optional — omit it to hide the "of N" label and the last-page button.
   */
  pageIndex?: number;
  pageCount?: number;
  onPageChange?: (pageIndex: number, pageSize: number) => void;
  /** Controlled server-side sorting. Requires both sorting and onSortingChange. */
  sorting?: SortingState;
  onSortingChange?: (sorting: SortingState) => void;
};

function DragHandle({ id }: { id: string | number }) {
  const { attributes, listeners } = useSortable({
    id: id.toString(),
  });

  return (
    <Button
      {...attributes}
      {...listeners}
      variant="ghost"
      size="icon"
      className="text-muted-foreground size-7 hover:bg-transparent"
    >
      <IconGripVertical className="text-muted-foreground size-3" />
      <span className="sr-only">Drag to reorder</span>
    </Button>
  );
}

function DraggableRow<TData>({
  row,
  enableDrag,
  getRowId,
}: {
  row: Row<TData>;
  enableDrag: boolean;
  getRowId?: (row: TData) => string;
}) {
  const rowId = getRowId
    ? getRowId(row.original)
    : String((row.original as { id: string | number }).id);
  const { transform, transition, setNodeRef, isDragging } = useSortable({
    id: rowId,
  });

  if (!enableDrag) {
    return (
      <TableRow data-state={row.getIsSelected() && "selected"}>
        {row.getVisibleCells().map((cell) => (
          <TableCell key={cell.id} className="px-4 py-4">
            {flexRender(cell.column.columnDef.cell, cell.getContext())}
          </TableCell>
        ))}
      </TableRow>
    );
  }

  return (
    <TableRow
      data-state={row.getIsSelected() && "selected"}
      data-dragging={isDragging}
      ref={setNodeRef}
      className="relative z-0 data-[dragging=true]:z-10 data-[dragging=true]:opacity-80"
      style={{
        transform: CSS.Transform.toString(transform),
        transition: transition,
      }}
    >
      {row.getVisibleCells().map((cell) => (
        <TableCell key={cell.id} className="px-4 py-4">
          {flexRender(cell.column.columnDef.cell, cell.getContext())}
        </TableCell>
      ))}
    </TableRow>
  );
}

export function DataTable<TData extends { id: string | number }>({
  data: initialData,
  columns,
  enableDrag = false,
  enableSelection = true,
  getRowId,
  renderToolbar,
  isLoading = false,
  searchQuery,
  emptyMessage = "No results.",
  pageIndex,
  pageCount,
  onPageChange,
  sorting: sortingProp,
  onSortingChange,
}: DataTableProps<TData>) {
  const [data, setData] = React.useState(() => initialData);
  const [rowSelection, setRowSelection] = React.useState({});
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({});
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    [],
  );
  const [internalSorting, setInternalSorting] = React.useState<SortingState>(
    [],
  );
  const [pageSize, setPageSize] = React.useState(10);
  const [internalPageIndex, setInternalPageIndex] = React.useState(0);
  const sortableId = React.useId();
  const sensors = useSensors(
    useSensor(MouseSensor, {}),
    useSensor(TouchSensor, {}),
    useSensor(KeyboardSensor, {}),
  );

  React.useEffect(() => {
    setData(initialData);
  }, [initialData]);

  const isControlled = pageIndex !== undefined && onPageChange !== undefined;
  const isSortingControlled =
    sortingProp !== undefined && onSortingChange !== undefined;
  const sorting = isSortingControlled ? sortingProp : internalSorting;

  const handleSortingChange = React.useCallback(
    (updater: SortingState | ((old: SortingState) => SortingState)) => {
      const next =
        typeof updater === "function" ? updater(sorting) : updater;
      if (isSortingControlled) {
        onSortingChange(next);
      } else {
        setInternalSorting(next);
      }
    },
    [isSortingControlled, onSortingChange, sorting],
  );

  const dataIds = React.useMemo<UniqueIdentifier[]>(
    () =>
      data?.map((item) => (getRowId ? getRowId(item) : String(item.id))) || [],
    [data, getRowId],
  );

  const normalizedQuery = (searchQuery || "").trim().toLowerCase();
  const displayData = React.useMemo(() => {
    if (isControlled) return data;
    if (!normalizedQuery) return data;
    return data.filter((row) => rowMatchesSearch(row, normalizedQuery));
  }, [data, normalizedQuery, isControlled]);

  const clientPageCount = Math.max(
    Math.ceil(displayData.length / pageSize),
    1,
  );
  const currentPageIndex = isControlled
    ? pageIndex
    : Math.min(internalPageIndex, clientPageCount - 1);

  const table = useReactTable({
    data: displayData,
    columns,
    state: {
      sorting,
      columnVisibility,
      rowSelection,
      columnFilters,
      pagination: isControlled
        ? { pageIndex: pageIndex, pageSize }
        : { pageIndex: currentPageIndex, pageSize },
    },
    getRowId: getRowId || ((row) => String(row.id)),
    enableRowSelection: enableSelection,
    onRowSelectionChange: setRowSelection,
    onSortingChange: handleSortingChange,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: () => {
      // Pagination is driven by direct button handlers below; this is intentionally a no-op.
    },
    manualPagination: isControlled,
    manualSorting: isSortingControlled,
    pageCount: isControlled ? (pageCount ?? -1) : clientPageCount,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    ...(isSortingControlled ? {} : { getSortedRowModel: getSortedRowModel() }),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
  });

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (active && over && active.id !== over.id) {
      setData((data) => {
        const oldIndex = dataIds.indexOf(active.id);
        const newIndex = dataIds.indexOf(over.id);
        return arrayMove(data, oldIndex, newIndex);
      });
    }
  }

  const finalColumns = React.useMemo(() => {
    if (enableDrag) {
      return [
        {
          id: "drag",
          header: () => null,
          cell: ({ row }: { row: Row<TData> }) => (
            <DragHandle
              id={getRowId ? getRowId(row.original) : row.original.id}
            />
          ),
        },
        ...columns,
      ];
    }
    return columns;
  }, [columns, enableDrag, getRowId]);

  const skeletonRowKeys = [
    "skeleton-row-0",
    "skeleton-row-1",
    "skeleton-row-2",
    "skeleton-row-3",
    "skeleton-row-4",
    "skeleton-row-5",
    "skeleton-row-6",
    "skeleton-row-7",
  ];
  const skeletonColumns = finalColumns;

  const effectivePageCount = isControlled ? pageCount : clientPageCount;
  const hasPageCount = effectivePageCount !== undefined && effectivePageCount > 0;
  const canGoPrev = currentPageIndex > 0;
  const canGoNext = isControlled
    ? pageCount !== undefined
      ? pageIndex < pageCount - 1
      : data.length > 0
    : currentPageIndex < clientPageCount - 1;

  // Keep the controlled page in range, e.g. after deleting the last row of the last page.
  React.useEffect(() => {
    if (
      isControlled &&
      !isLoading &&
      pageCount !== undefined &&
      pageCount > 0 &&
      pageIndex > pageCount - 1
    ) {
      onPageChange(pageCount - 1, pageSize);
    }
  }, [isControlled, isLoading, pageCount, pageIndex, pageSize, onPageChange]);

  // Search changes restart client-side pagination.
  React.useEffect(() => {
    setInternalPageIndex(0);
  }, [normalizedQuery]);

  function goToPage(next: number) {
    if (isControlled) {
      onPageChange(next, pageSize);
    } else {
      setInternalPageIndex(Math.max(0, next));
    }
  }

  function handlePageSizeChange(newSize: number) {
    setPageSize(newSize);
    if (isControlled) {
      onPageChange(0, newSize);
    } else {
      setInternalPageIndex(0);
    }
  }

  return (
    <div className="relative flex flex-col gap-4 overflow-auto">
      {renderToolbar && (
        <div className="flex items-center justify-between px-4 lg:px-6">
          {renderToolbar()}
          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <IconLayoutColumns />
                  <span className="hidden lg:inline">Customize Columns</span>
                  <span className="lg:hidden">Columns</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                {table
                  .getAllColumns()
                  .filter(
                    (column) =>
                      typeof column.accessorFn !== "undefined" &&
                      column.getCanHide(),
                  )
                  .map((column) => {
                    return (
                      <DropdownMenuCheckboxItem
                        key={column.id}
                        className="capitalize"
                        checked={column.getIsVisible()}
                        onCheckedChange={(value) =>
                          column.toggleVisibility(!!value)
                        }
                      >
                        {column.id}
                      </DropdownMenuCheckboxItem>
                    );
                  })}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      )}
      <div className="overflow-hidden bg-white">
        {enableDrag ? (
          <DndContext
            collisionDetection={closestCenter}
            modifiers={[restrictToVerticalAxis]}
            onDragEnd={handleDragEnd}
            sensors={sensors}
            id={sortableId}
          >
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => {
                      return (
                        <TableHead
                          key={header.id}
                          colSpan={header.colSpan}
                          className="h-11 bg-white px-4 text-xs"
                        >
                          {header.isPlaceholder
                            ? null
                            : flexRender(
                                header.column.columnDef.header,
                                header.getContext(),
                              )}
                        </TableHead>
                      );
                    })}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody className="**:data-[slot=table-cell]:first:w-8">
                {isLoading ? (
                  skeletonRowKeys.map((rowKey) => (
                    <TableRow key={rowKey}>
                      {skeletonColumns.map((col) => (
                        <TableCell
                          key={`${rowKey}-${col.id}`}
                          className="px-4 py-4"
                        >
                          <Skeleton className="h-4 w-full" />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : table.getRowModel().rows?.length ? (
                  <SortableContext
                    items={dataIds}
                    strategy={verticalListSortingStrategy}
                  >
                    {table.getRowModel().rows.map((row) => (
                      <DraggableRow
                        key={row.id}
                        row={row}
                        enableDrag={enableDrag}
                        getRowId={getRowId}
                      />
                    ))}
                  </SortableContext>
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={finalColumns.length}
                      className="h-24 text-center"
                    >
                      {emptyMessage}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </DndContext>
        ) : (
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => {
                    return (
                      <TableHead
                        key={header.id}
                        colSpan={header.colSpan}
                        className="h-11 bg-white px-4 text-xs"
                      >
                        {header.isPlaceholder ? null : (
                          <div
                            className={
                              header.column.getCanSort()
                                ? "flex cursor-pointer select-none items-center gap-2"
                                : ""
                            }
                            onClick={header.column.getToggleSortingHandler()}
                          >
                            {flexRender(
                              header.column.columnDef.header,
                              header.getContext(),
                            )}
                            {header.column.getCanSort() && (
                              <span className="ml-2">
                                {{
                                  asc: <IconChevronUp className="h-4 w-4" />,
                                  desc: <IconChevronDown className="h-4 w-4" />,
                                }[header.column.getIsSorted() as string] ?? (
                                  <IconChevronDown className="h-4 w-4 opacity-50" />
                                )}
                              </span>
                            )}
                          </div>
                        )}
                      </TableHead>
                    );
                  })}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {isLoading ? (
                skeletonRowKeys.map((rowKey) => (
                  <TableRow key={rowKey}>
                    {skeletonColumns.map((col) => (
                      <TableCell
                        key={`${rowKey}-${col.id}`}
                        className="px-4 py-4"
                      >
                        <Skeleton className="h-4 w-full" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : table.getRowModel().rows?.length ? (
                table
                  .getRowModel()
                  .rows.map((row) => (
                    <DraggableRow
                      key={row.id}
                      row={row}
                      enableDrag={false}
                      getRowId={getRowId}
                    />
                  ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={finalColumns.length}
                    className="h-24 text-center"
                  >
                    {emptyMessage}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </div>

      {(isControlled || displayData.length > 0) && (
        <div className="flex items-center justify-end px-1 py-2">
          <div className="text-muted-foreground hidden flex-1 text-sm lg:flex">
            {enableSelection ? (
              <>
                {table.getFilteredSelectedRowModel().rows.length} of{" "}
                {table.getFilteredRowModel().rows.length} row(s) selected.
              </>
            ) : (
              <>
                {isControlled
                  ? `${table.getFilteredRowModel().rows.length} item(s) on this page.`
                  : `${displayData.length} item(s) total.`}
              </>
            )}
          </div>
          <div className="flex w-full items-center gap-8 lg:w-fit">
            <div className="hidden items-center gap-2 lg:flex">
              <Label htmlFor="rows-per-page" className="text-sm font-medium">
                Rows per page
              </Label>
              {isLoading ? (
                <Skeleton className="h-9 w-24" />
              ) : (
                <Select
                  value={`${pageSize}`}
                  onValueChange={(value) =>
                    handlePageSizeChange(Number(value))
                  }
                >
                  <SelectTrigger size="sm" className="w-20" id="rows-per-page">
                    <SelectValue placeholder={pageSize} />
                  </SelectTrigger>
                  <SelectContent side="top">
                    {[10, 20, 30, 40, 50].map((size) => (
                      <SelectItem key={size} value={`${size}`}>
                        {size}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
            <div className="flex items-center justify-center text-sm font-medium">
              {isLoading ? (
                <Skeleton className="h-4 w-44" />
              ) : (
                <>
                  Page {currentPageIndex + 1}
                  {hasPageCount ? ` of ${effectivePageCount}` : ""}
                </>
              )}
            </div>
            <div className="ml-auto flex items-center gap-2 lg:ml-0">
              {isLoading ? (
                <>
                  <Skeleton className="hidden h-9 w-9 rounded-md lg:flex" />
                  <Skeleton className="h-9 w-9 rounded-md" />
                  <Skeleton className="h-9 w-9 rounded-md" />
                  {hasPageCount && (
                    <Skeleton className="hidden h-9 w-9 rounded-md lg:flex" />
                  )}
                </>
              ) : (
                <>
                  <Button
                    variant="outline"
                    className="hidden h-8 w-8 p-0 lg:flex"
                    onClick={() => goToPage(0)}
                    disabled={!canGoPrev}
                  >
                    <span className="sr-only">Go to first page</span>
                    <IconChevronsLeft />
                  </Button>
                  <Button
                    variant="outline"
                    className="size-8"
                    size="icon"
                    onClick={() => goToPage(currentPageIndex - 1)}
                    disabled={!canGoPrev}
                  >
                    <span className="sr-only">Go to previous page</span>
                    <IconChevronLeft />
                  </Button>
                  <Button
                    variant="outline"
                    className="size-8"
                    size="icon"
                    onClick={() => goToPage(currentPageIndex + 1)}
                    disabled={!canGoNext}
                  >
                    <span className="sr-only">Go to next page</span>
                    <IconChevronRight />
                  </Button>
                  {hasPageCount && (
                    <Button
                      variant="outline"
                      className="hidden size-8 lg:flex"
                      size="icon"
                      onClick={() => goToPage((effectivePageCount ?? 1) - 1)}
                      disabled={!canGoNext}
                    >
                      <span className="sr-only">Go to last page</span>
                      <IconChevronsRight />
                    </Button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

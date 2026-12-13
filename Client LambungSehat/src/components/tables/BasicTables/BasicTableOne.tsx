import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../../ui/table";

interface TableProps {
  headers: string[];
  data: any[];
  renderRow: (item: any, index: number) => React.ReactNode; // 🔥 tambah index
  onEdit?: (item: any) => void;
  onDelete?: (item: any) => void;
}

export default function BasicTableOne({
  headers,
  data,
  renderRow,
  onEdit,
  onDelete,
}: TableProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-slate-900">
      <div className="max-w-full overflow-x-auto">
        <Table>

          {/* HEADER */}
          <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
            <TableRow>
              {headers.map((header, idx) => (
                <TableCell
                  key={idx}
                  isHeader
                  className="px-5 py-3 font-semibold text-gray-600 text-start text-sm dark:text-gray-300"
                >
                  {header}
                </TableCell>
              ))}

              {(onEdit || onDelete) && (
                <TableCell
                  isHeader
                  className="px-5 py-3 font-semibold text-gray-600 text-start text-sm dark:text-gray-300"
                >
                  Aksi
                </TableCell>
              )}
            </TableRow>
          </TableHeader>

          {/* BODY */}
          <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
            {data.map((item, idx) => (
              <TableRow
                key={idx}
                className="hover:bg-gray-50 dark:hover:bg-slate-800 transition"
              >
                {/* 🔥 KIRIM INDEX KE RENDER */}
                {renderRow(item, idx)}

                {(onEdit || onDelete) && (
                  <TableCell className="px-5 py-4 space-x-3 text-start">
                    {onEdit && (
                      <button
                        onClick={() => onEdit(item)}
                        className="text-blue-500 hover:text-blue-600 dark:text-blue-400"
                      >
                        Edit
                      </button>
                    )}

                    {onDelete && (
                      <button
                        onClick={() => onDelete(item)}
                        className="text-red-500 hover:text-red-600 dark:text-red-400"
                      >
                        Hapus
                      </button>
                    )}
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>

        </Table>
      </div>
    </div>
  );
}
-- AlterEnum
ALTER TYPE "FormaPagamento" ADD VALUE 'CHEQUE';

-- AlterTable
ALTER TABLE "Pagamento" ADD COLUMN     "contaDeposito" TEXT;

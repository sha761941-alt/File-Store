<?php

use Illuminate\\Database\\Migrations\\Migration;
use Illuminate\\Database\\Schema\\Blueprint;
use Illuminate\\Support\\Facades\\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->string('network', 32)->nullable()->after('gateway_name');
            $table->string('receipt_path')->nullable()->after('external_ref');
            $table->string('tx_hash', 191)->nullable()->unique()->after('receipt_path');
            $table->string('review_status', 20)->default('not_submitted')->after('status');
            $table->foreignId('reviewed_by')->nullable()->after('review_status')->constrained('users')->nullOnDelete();
            $table->timestamp('reviewed_at')->nullable()->after('reviewed_by');
            $table->text('review_note')->nullable()->after('reviewed_at');
        });
    }

    public function down(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->dropForeign(['reviewed_by']);
            $table->dropUnique(['tx_hash']);
            $table->dropColumn([
                'network',
                'receipt_path',
                'tx_hash',
                'review_status',
                'reviewed_by',
                'reviewed_at',
                'review_note',
            ]);
        });
    }
};

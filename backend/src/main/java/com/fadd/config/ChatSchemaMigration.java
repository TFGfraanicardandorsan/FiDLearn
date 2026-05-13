package com.fadd.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.DatabaseMetaData;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.Locale;

@Component
public class ChatSchemaMigration implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(ChatSchemaMigration.class);

    private final DataSource dataSource;

    public ChatSchemaMigration(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    @Override
    public void run(ApplicationArguments args) {
        try (Connection connection = dataSource.getConnection()) {
            if (!tableExists(connection, "mensajes")) {
                return;
            }

            Boolean destinatarioNullable = isColumnNullable(connection, "mensajes", "destinatario_id");
            if (destinatarioNullable == null || destinatarioNullable) {
                return;
            }

            try (Statement statement = connection.createStatement()) {
                statement.execute("ALTER TABLE mensajes ALTER COLUMN destinatario_id DROP NOT NULL");
                log.info("Migracion de chat aplicada: mensajes.destinatario_id ahora permite mensajes de grupo");
            }
        } catch (SQLException ex) {
            log.warn("No se pudo comprobar o aplicar la migracion de chat: {}", ex.getMessage());
        }
    }

    private boolean tableExists(Connection connection, String tableName) throws SQLException {
        DatabaseMetaData metaData = connection.getMetaData();
        for (String candidate : candidates(tableName)) {
            try (ResultSet tables = metaData.getTables(connection.getCatalog(), null, candidate, new String[] { "TABLE" })) {
                if (tables.next()) {
                    return true;
                }
            }
        }
        return false;
    }

    private Boolean isColumnNullable(Connection connection, String tableName, String columnName) throws SQLException {
        DatabaseMetaData metaData = connection.getMetaData();
        for (String tableCandidate : candidates(tableName)) {
            for (String columnCandidate : candidates(columnName)) {
                try (ResultSet columns = metaData.getColumns(connection.getCatalog(), null, tableCandidate, columnCandidate)) {
                    if (columns.next()) {
                        int nullable = columns.getInt("NULLABLE");
                        return nullable != DatabaseMetaData.columnNoNulls;
                    }
                }
            }
        }
        return null;
    }

    private String[] candidates(String identifier) {
        return new String[] {
                identifier,
                identifier.toUpperCase(Locale.ROOT),
                identifier.toLowerCase(Locale.ROOT)
        };
    }
}

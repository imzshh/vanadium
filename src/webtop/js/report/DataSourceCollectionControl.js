/**
 * Created by benyue.liu on 2017/5/22.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import DimensionChartDataSource from './dataSourceControl/DimensionChartDataSource';
import PartSizeQualificationRateDataSource from './dataSourceControl/PartSizeQualificationRateDataSource';

class DataSourceCollectionControl extends Component {
    render() {
        const { dataSourceAttributes, urlParams, state } = this.props;
        let dataSourceComponents = [];
        dataSourceAttributes &&
            Object.keys(dataSourceAttributes).forEach((key, index) => {
                const dataSourceAttribute = dataSourceAttributes[key];
                const { type, name, attributes, id } = dataSourceAttribute;
                const options = { name, id };
                attributes &&
                    Object.keys(attributes).forEach((itemKey) => {
                        const item = attributes[itemKey];
                        options[item.name] = item.value;
                        if (item.valueSource == 'queryString' && item.sourceFieldName) {
                            options[item.name] = urlParams && urlParams[item.sourceFieldName];
                        } else if (item.valueSource == 'reportAttribute' && item.sourceFieldName) {
                            options[item.name] = this.getReportAttributeParam(item.sourceFieldName);
                        }
                        if (item.controlType == 'number' && options[item.name]) {
                            options[item.name] = parseInt(options[item.name], 10);
                        }
                    });
                let DataSourceControl = null;
                if (type == 'dimensionChart') {
                    DataSourceControl = DimensionChartDataSource;
                } else if (type == 'partSizePassRate') {
                    DataSourceControl = PartSizeQualificationRateDataSource;
                }
                if (DataSourceControl == null) {
                    return null;
                }
                dataSourceComponents.push(
                    <DataSourceControl
                        key={index}
                        options={options}
                        onUpdateDataSourceName={(name) => this.handleUpdateDataSourceName(name, dataSourceAttribute)}
                        onUpdate={(data, id, dataSourceName, status, options) => this.updateDataSourceData(data, id, dataSourceName, status, type, options)}
                    />,
                );
            });

        if (state == 'archived') {
            return <div>{dataSourceComponents}</div>;
        }

        return <div className="v-report-data-source-container">{dataSourceComponents}</div>;
    }

    shouldComponentUpdate(nextProps) {
        const { dataSourceAttributes, urlParams, reportAttributes } = this.props;
        return nextProps.dataSourceAttributes != dataSourceAttributes || nextProps.reportAttributes != reportAttributes || nextProps.urlParams != urlParams;
    }

    handleUpdateDataSourceName(name, dataSource) {
        const { onDataSourceChange } = this.props;
        onDataSourceChange && onDataSourceChange(Object.assign({}, dataSource, { name }));
    }

    getReportAttributeParam(fieldName) {
        const { reportAttributes, urlParams, state } = this.props;
        let reportParamValue;
        if (reportAttributes && reportAttributes[fieldName]) {
            const { name, value, valueSource, sourceFieldName } = reportAttributes[fieldName];
            if (name == fieldName) {
                reportParamValue = value;
                if (valueSource == 'queryString' && (state == 'export' || state == 'archived')) {
                    reportParamValue = urlParams && urlParams[sourceFieldName];
                }
            }
        }
        return reportParamValue;
    }

    updateDataSourceData(data, id, dataSourceName, status, dataType, options) {
        const { onDataSourceChange } = this.props;
        onDataSourceChange &&
            onDataSourceChange({
                id: id,
                type: dataType,
                name: dataSourceName,
                data: data,
                status: status,
                params: options,
            });
    }
}

export default reduxUtility.connectComponent({
    component: DataSourceCollectionControl,
    stateProps: ['lang'],
    actionProps: [],
});

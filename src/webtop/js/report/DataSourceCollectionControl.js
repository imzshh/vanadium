/**
 * Created by benyue.liu on 2017/5/22.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import DimensionChartDataSource from './dataSourceControl/DimensionChartDataSource';
import PartSizeQualificationRateDataSource from './dataSourceControl/PartSizeQualificationRateDataSource';

class DataSourceCollectionControl extends Component {

    render(){
        const {dataSourceAttributes,urlParams} = this.props;
        let dataSourceComponents = [];
        dataSourceAttributes && Object.keys(dataSourceAttributes).forEach((key,index) => {
            const dataSourceAttribute = dataSourceAttributes[key];
            const {type,name,attributes,id} = dataSourceAttribute;
            const options = {name,id};
            attributes && Object.keys(attributes).forEach(itemKey => {
                const item = attributes[itemKey];
                options[item.name] = item.value;
                if(item.valueSource == 'queryString' && item.sourceFieldName){
                    options[item.name] = urlParams && urlParams[item.sourceFieldName];
                }else if(item.valueSource == 'reportAttribute' && item.sourceFieldName){
                    options[item.name] = this.getReportAttributeParam(item.sourceFieldName);
                }
                if(item.controlType == "number" && options[item.name]){
                    options[item.name] = parseInt(options[item.name],10);
                }
            });
            let DataSourceControl = null;
            if(type == 'dimensionChart'){
                DataSourceControl = DimensionChartDataSource;
            }else if(type == 'partSizePassRate'){
                DataSourceControl = PartSizeQualificationRateDataSource;
            }
            if(DataSourceControl == null){
                return null;
            }
            dataSourceComponents.push(<DataSourceControl key={index} options={options} onUpdate={this.updateDataSourceData.bind(this)}/>);
        });
        return (
            <div className="v-report-data-source-container">
                {dataSourceComponents}
            </div>
        )
    }

    shouldComponentUpdate(nextProps){
        const {dataSourceAttributes,urlParams,reportAttributes} = this.props;
        return nextProps.dataSourceAttributes != dataSourceAttributes || nextProps.reportAttributes != reportAttributes || nextProps.urlParams != urlParams;
    }

    getReportAttributeParam(fieldName){
        const {reportAttributes,urlParams,state} = this.props;
        let reportParamValue;
        if(reportAttributes && reportAttributes[fieldName]){
            const {name,value,valueSource,sourceFieldName} = reportAttributes[fieldName];
            if(name == fieldName){
                reportParamValue = value;
                if(valueSource == 'queryString' && state == 'export'){
                    reportParamValue = urlParams && urlParams[sourceFieldName];
                }
            }
        }
        return reportParamValue;
    }

    updateDataSourceData(metricSet,id,dataSourceName,status){
        const {onDataSourceChange,dataSources} = this.props;
        const dataList = dataSources ? [].concat(dataSources) : [];
        let currentDataIsExist = false;
        dataList && dataList.forEach(source => {
            if(source.id == id){
                currentDataIsExist = true;
                source.data = metricSet;
                source.status = status || 600;
            }
        });
        if(!currentDataIsExist){
            dataList.push({
                id: id,
                name: dataSourceName,
                data: metricSet,
                status: status || 600
            });
        }
        onDataSourceChange && onDataSourceChange(dataList);
    }
}

export default reduxUtility.connectComponent({
    component: DataSourceCollectionControl,
    stateProps: [
        'lang'
    ],
    actionProps: []
});
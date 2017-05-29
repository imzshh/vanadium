/**
 * Created by benyue.liu on 2017/5/22.
 */
import React, {Component, PropTypes} from 'react';
import {getDataSourceConfig} from './dataSourceConfig/configIndex';
import * as reduxUtility from '../utilities/reduxUtility';
import {Icon,Button,Form} from 'antd';
import AddDataSourceFormModal from './AddDataSourceFormModal';
import * as metricSetApi from '../apis/metricSetApi';
import * as qualificationRateApi from  '../apis/qualificationRateApi';

class DataSourceCollectionControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            addDataSourceModalVisible: false,
            AddDataSourceFormModal: Form.create()(AddDataSourceFormModal)
        };
    }

    render(){
        const {dataSources,state} = this.props;
        const {addDataSourceModalVisible,AddDataSourceFormModal} = this.state;
        let dataSourceComponents = [];
        dataSources && Object.keys(dataSources).forEach(key => {
            const item = dataSources[key];
            const {id,name} = item;
            dataSourceComponents.push(<Button key={id} onClick={() => this.handleSelectDataSource(item)}>{name}</Button>);
        });
        return (
            <div className="v-report-data-source-container">
                <div className="v-toolbar v-data-source-btn-menu">
                    {dataSourceComponents}
                    {
                        state != 'view' ? <Button type="dashed" onClick={this.handleAddDataSource.bind(this)}><Icon type="plus"/></Button> : ''
                    }
                </div>
                <AddDataSourceFormModal visible={addDataSourceModalVisible} onSure={this.handleSureAddDataSource.bind(this)}
                                        onCancel={this.handleCancelModal.bind(this)}/>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedReportFlag = true;
        this.getDataSourceData();
    }

    componentDidUpdate(nextProps){
        if(nextProps.dataSources != this.props.dataSources){
            this.getDataSourceData();
        }
    }

    componentWillUnmount(){
        this.isMountedReportFlag = false;
    }

    handleAddDataSource(){
        this.setState({
            addDataSourceModalVisible: true,
            AddDataSourceFormModal: Form.create()(AddDataSourceFormModal)
        });
    }

    handleSelectDataSource(dataSource){
        const {onChange,dataSources} = this.props;
        onChange && onChange(dataSources,dataSource);
    }

    handleSureAddDataSource(dataSource){
        this.setState({
            addDataSourceModalVisible: false
        },() => {
            const {onChange,dataSources} = this.props;
            const items = dataSources ? [].concat(dataSources) : [];
            items.push(dataSource);
            onChange && onChange(items,dataSource);
        });
    }

    handleCancelModal(){
        this.setState({
            addDataSourceModalVisible: false
        });
    }

    dimensionChartDataRequest(params){
        const {setError} = this.props;
        const {timeFrom,timeTo,codes,limit,partId,id,dataSourceName,dimensionIds} = params || {};
        if(((!timeFrom || !timeTo) && !limit) || (!partId && !dimensionIds && !dimensionIds.length)){
            return false;
        }
        const options = {
            timeFrom: timeFrom,
            timeTo: timeTo,
            codes: codes,
            limit: limit,
            modelId: partId,
            dimensionIds: dimensionIds,
            includeDimensionStatistic: true
        };
        metricSetApi.getDimensionMetricSet(options).then(({response,body}) => {
            if(this.isMountedReportFlag){
                this.updateDataSourceData(body.metricSet,id,dataSourceName);
            }
        }).catch(err => {
            if(this.isMountedReportFlag){
                setError && setError(err);
            }
        });
    }

    partSizePassRateDataRequest(params){
        const {partId,regionId,isTrendSelected,isSpecSelected,isRejectSelected,isUndeterminedSelected,
            timeFrom,timeTo,codes,limit,dataSourceName,id} = params || {};
        if ((partId || regionId) && ((timeFrom && timeTo) || limit)) {
            let periodDate = new Date();
            const options = {
                modelId: partId,
                regionId: regionId,
                reportGroupType: 'cycle',
                timeFrom: timeFrom,
                timeTo: timeTo,
                limit: limit,
                codes: codes,
                beginTime: periodDate,
                isTrendSelected: isTrendSelected,
                isSpecSelected: isSpecSelected,
                isRejectSelected: isRejectSelected,
                isUndeterminedSelected: isUndeterminedSelected
            };
            qualificationRateApi.getQualificationRate(options).then(({request,body}) => {
                if(this.isMountedReportFlag){
                    this.updateDataSourceData(body.qualityStatistics,id,dataSourceName);
                }
            }).catch(err => {
                if(this.isMountedReportFlag) {
                    this.props.setError(err);
                }
            });
        }
    }

    updateDataSourceData(metricSet,id,dataSourceName){
        const {onDataSourceChange,sourceData} = this.props;
        const dataList = sourceData ? [].concat(sourceData) : [];
        let currentDataIsExist = false;
        dataList && dataList.forEach(source => {
            if(source.id == id){
                currentDataIsExist = true;
                source.data = metricSet;
            }
        });
        if(!currentDataIsExist){
            dataList.push({
                id: id,
                name: dataSourceName,
                data: metricSet
            });
        }
        onDataSourceChange && onDataSourceChange(dataList);
    }

    /*---------------------------------- get dimension chart data source start ---------------------------------*/
    getDataSourceData(){
        const {dataSources,ulParams} = this.props;
        dataSources && Object.keys(dataSources).forEach(key => {
            const dataSource = dataSources[key];
            const {type,name,attributes,id} = dataSource;
            const params = {name,id};
            attributes && Object.keys(attributes).forEach(itemKey => {
                const item = attributes[itemKey];
                params[item.name] = item.value;
                if(item.valueSource == 'queryString' && item.sourceFieldName){
                    params[item.name] = ulParams && ulParams[item.sourceFieldName];
                }
                if(item.controlType == "number" && params[item.name]){
                    params[item.name] = parseInt(params[item.name],10);
                }
            });
            if(type == 'dimensionChart'){
                this.dimensionChartDataRequest(params);
            }else if(type == 'partSizePassRate'){
                this.partSizePassRateDataRequest(params);
            }
        });
    }
    /*---------------------------------- get dimension chart data source end ---------------------------------*/
}

export default reduxUtility.connectComponent({
    component: DataSourceCollectionControl,
    stateProps: [
        'lang'
    ],
    actionProps: []
});
/**
 * Created by benyue.liu on 2016/5/9.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Button,Row,Col,Spin,Card,Form,Input,InputNumber,message,Modal,Table,Checkbox,DatePicker} from 'antd';
import {listQueryMeasuredValuesResult} from '../apis/dataExportingApi';
import SamplesSettingCard from '../components/SamplesSettingCard';
import PointsSelect from '../components/PointsSelect';

const FormItem = Form.Item;

class DataExportingPage extends Component {
    constructor(props){
        super(props);
        this.state = {
            sampleFormData:{
                timeFrom: undefined,
                timeTo: undefined,
                codes: '',
                limit: 50
            },
            samples: [],
            points: null,
            dimensionId: '',
            sampleVisible: false,
            measuredValues: []
        }
    }

    render(){
        let {lang} = this.props;
        const {partId,regionId} = this.props.params;
        let {samples,points,measuredValues,sampleFormData,dimensionId} = this.state;

        let columns = [];
        if(samples&&samples.length){
            columns = [{
                title:lang.monitoring,
                key:'name',
                dataIndex:'name',
                width: 100
            }];
            samples.forEach(item => {
                let obj = {
                    title:item.code,
                    key:item.id,
                    dataIndex:item.id,
                    width: 100
                };
                columns.push(obj);
            });
        }
        let dataSource = [];
        if(points){
            points.forEach(menu => {
                if(!menu.key){
                    menu.key = menu.id;
                }
                measuredValues.forEach(item => {
                    if(menu.key == item.pointId){
                        menu[item.sampleId] = '';
                        if(item.deviation){
                            menu[item.sampleId] = item.deviation
                        }
                    }
                });
            });
            dataSource = points;

            if(dimensionId){
                let array = [];
                points.forEach(item => {
                    if(dimensionId == item.key){
                        array.push(item);
                        dataSource = array;
                    }
                });
            }
        }

        const pagination = {
            total: dataSource.length,
            pageSize: 50
        };
        let dataExportingTableHtml = <Table dataSource={dataSource} scroll={{x:200,y:200}} bodyStyle={{height:700}}  pagination={pagination} size='middle'
                        columns={columns}/>;
        if(!points){
            dataExportingTableHtml = <div className='v-init-loading'>
                请稍后，数据正在加载中 <Spin />
            </div>;
        }

        return (
            <div>
                <div className='v-left-form'>
                    <SamplesSettingCard data={sampleFormData} onChange={this.getSamplesSettingFormData.bind(this)}></SamplesSettingCard>
                    <Card>
                        {lang.monitoring}：
                        <PointsSelect partId={partId} regionId={regionId} onSelected={this.getDimensionId.bind(this)}></PointsSelect>
                    </Card>
                    <div className='v-btn'>
                        <Button type="primary" onClick={this.handleQuery.bind(this)}>{lang.query}</Button>
                    </div>
                </div>
                <div className='v-right-chart-top-tools'>
                    <div className='v-export-btn'>
                        <Button>{lang.export}</Button>
                    </div>
                </div>
                <div className='v-right-chart-content'>
                    {dataExportingTableHtml}
                </div>
            </div>
        )
    }

    componentWillMount(){
        let data = webtop.getLocalStorageItem('sampleSetting');
        if(data){
            data = webtop.jsonParse(data);
            this.setState({
                sampleFormData: data
            });
        }
    }

    componentDidMount(){
        this.getDataExportingData(this.props);
    }

    componentWillUpdate(nextProps,nextState){
        const isUpdate = nextProps.params.partId != this.props.params.partId ||
            nextProps.params.regionId != this.props.params.regionId;
        if(isUpdate){
            this.getDataExportingData(nextProps);
        }
    }

    getDimensionId(value){
        this.setState({
            dimensionId: value
        });
    }

    getSamplesSettingFormData(values){
        this.setState({
            sampleFormData: values
        });
        webtop.setLocalStorageItem('sampleSetting',JSON.stringify(values));
    }

    handleQuery(){
        this.getDataExportingData(this.props);
    }

    getDataExportingData(nowProps){
        const {sampleFormData} = this.state;
        const {partId} = nowProps.params;
        if(partId && !isNaN(parseInt(partId))){
            let options = {
                measuredAtFrom: sampleFormData.timeFrom,
                measuredAtTo: sampleFormData.timeTo,
                partId: partId,
                codes: sampleFormData.codes,
                limit: sampleFormData.limit
            };
            listQueryMeasuredValuesResult(options).then(({response,body}) => {
                let result = body.queryMeasuredValuesResult;
                this.setState({
                    samples: result.samples,
                    points: result.points,
                    measuredValues: result.measuredValues
                });
            }).catch(err => {
                nowProps.setError(err);
            });
        }else{
            const {lang} = this.props;
            message.error(lang.noSelectedPart);
        }
    }
}

export default reduxUtility.connectComponent({
    component: DataExportingPage,
    stateProps: [
        'lang',
        'appState',
        'models',
        'regions'
    ],
    actionProps: [
        'setError'
    ]
});
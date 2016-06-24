/**
 * Created by benyue.liu on 2016/5/9.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Row,Col,Card,Form,Input,InputNumber,message,Modal,Table,Checkbox,DatePicker} from 'antd';
import {listQueryMeasuredValuesResult} from '../apis/dataExportingApi';
import SamplesSettingModal from '../components/SamplesSettingModal';
import PointsSelect from '../components/PointsSelect';

const createForm = Form.create;
const FormItem = Form.Item;

class DataExportingPage extends Component {
    constructor(props){
        super(props);
        this.state = {
            SamplesSettingModal: createForm()(SamplesSettingModal),
            sampleFormData:null,
            samples: [],
            points: [],
            dimensionId: '',
            sampleVisible: false,
            measuredValues: [],
            sampleContent: ''
        }
    }

    render(){
        let {lang} = this.props;
        const {partId,regionId} = this.props.params;
        let {samples,points,measuredValues,sampleVisible,sampleContent,SamplesSettingModal,dimensionId} = this.state;

        let columns = [];
        if(samples&&samples.length){
            columns = [{
                title:lang.monitoringPoints,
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
        }

        let dataSource = points;

        if(dimensionId){
            let array = [];
            points.forEach(item => {
                if(dimensionId == item.key){
                    array.push(item);
                    dataSource = array;
                }
            });
        }

        const pagination = {
            total: dataSource.length,
            pageSize: 50
        };

        return (
            <div className='v-chart-container'>
                <div className='v-left-form'>
                    <Card title={lang.sampleSet} extra={<Button onClick={this.handleClick.bind(this)}>{lang.changeSamplesSetting}</Button>}>
                        <SamplesSettingModal title={lang.changeSamplesSetting} visible={sampleVisible} onQuery={this.getFormData.bind(this)} onDisplay={this.handleDisplaySampleModal.bind(this)}></SamplesSettingModal>
                        {sampleContent}
                    </Card>
                    <Card>
                        {lang.monitoring}：
                        <PointsSelect partId={partId} regionId={regionId} onSelected={this.getDimensionId.bind(this)}></PointsSelect>
                    </Card>
                    <div className='v-btn'>
                        <Button type="primary" onClick={this.handleQuery.bind(this)}>{lang.query}</Button>
                        <Button>{lang.export}</Button>
                    </div>
                </div>
                <div className='v-right-chart'>
                    <Table dataSource={dataSource} scroll={{x:300,y:true}} useFixedHeader={true} pagination={pagination} size='middle' columns={columns} bordered/>
                </div>
            </div>
        )
    }

    componentWillMount() {
        this.handleQuery();
    }

    handleDisplaySampleModal(visible){
        this.setState({
            sampleVisible: visible
        });
    }

    handleClick(){
        this.setState({
            sampleVisible: true,
            SamplesSettingModal: createForm()(SamplesSettingModal)
        });
    }

    getDimensionId(value){
        this.setState({
            dimensionId: value
        });
    }

    handleQuery(){
        const {sampleFormData} = this.state;
        const {partId} = this.props.params;
        if(partId && !isNaN(parseInt(partId)) && sampleFormData){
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
                this.props.setError(err);
            });
        }
    }

    getFormData(values){
        let sampleContent = '';
        if(values){
            let timeFrom = this.formatTime(values.timeFrom,'-');
            let timeTo = this.formatTime(values.timeTo,'-');
            values.timeFrom = timeFrom;
            values.timeTo = timeTo;
            sampleContent = '最近'+ values.limit + '个样本' + ',测量时间从'+ timeFrom + '到' + timeTo;
            if(!timeFrom || !timeTo){
                sampleContent = '最近'+ values.limit + '个样本';
            }
        }
        this.setState({
            sampleFormData: values,
            sampleContent: sampleContent
        });
    }

    formatTime(time,symbol){
        if(time) {
            let year = time.getFullYear();
            let month = time.getMonth() + 1 >= 10 ? time.getMonth() + 1 : '0' + (time.getMonth() + 1);
            let day = time.getDate() >= 10 ? time.getDate() : '0' + time.getDate();
            let hour = time.getHours() >= 10 ? time.getHours() : '0' + time.getHours();
            let minute = time.getMinutes() >= 10 ? time.getMinutes() : '0' + time.getMinutes();
            let second = time.getSeconds() >= 10 ? time.getSeconds() : '0' + time.getSeconds();
            if(symbol){
                return year + symbol + month + symbol + day + ' ' + hour + ':' + minute + ':' + second;
            }
            return year + '/' + month + '/' + day + ' ' + hour + ':' + minute + ':' + second;
        }
        return '';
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
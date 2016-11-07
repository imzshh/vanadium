/**
 * Created by benyue.liu on 2016/5/9.
 */
import React, {Component, PropTypes} from 'react';
import ReactDOM from 'react-dom';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Button,Row,Col,Spin,Card,Form,Input,InputNumber,message,Modal,Table,Checkbox,DatePicker} from 'antd';
import {getMetricSet} from '../apis/metricSetApi';
import SamplesSettingCard from '../components/SamplesSettingCard';
import FeaturesMultipleTree from '../components/FeaturesMultipleTree';

const FormItem = Form.Item;

class DataGridPage extends Component {
    constructor(props){
        super(props);
        this.state = {
            sampleFormData:{
                timeFrom: null,
                timeTo: null,
                codes: '',
                limit: 50
            },
            cycles: [],
            dimensions: null,
            dimensionIds: [],
            selectedDimensionIdKeys: [],
            sampleVisible: false,
            metrics: [],
            isLoading : false
        };
    }

    render(){
        let {lang,models} = this.props;
        const {partId,regionId} = this.props.params;
        let {cycles,dimensions,metrics,sampleFormData,dimensionIds,selectedDimensionIdKeys} = this.state;
        let tableStyle = {
            height: 'calc(100vh - 320px)',
            minHeight: 300
        };
        let columns = [];
        const headStyle = {
            textAlign: 'center',
            height:'31px',
            width: '100%'
        };
        if(cycles&&cycles.length){
            columns = [{
                title:lang.monitoring,
                key:'name',
                dataIndex:'name',
                width: 100
            }];
            cycles.forEach(item => {
                let date = item.startedAt.substring(0,10) + ' ' + item.startedAt.substring(11,19);
                const titleHtml = <div style={headStyle}>
                    <span>{item.code}</span><br/>
                    <span>{date}</span>
                </div>;
                const obj = {
                    title:titleHtml,
                    key:item.id,
                    dataIndex:'cycles_'+ item.id,
                    width: 140
                };
                columns.push(obj);
            });
        }
        let dataSource = [];
        if(dimensions){
            dimensions.forEach(menu => {
                if(!menu.key){
                    menu.key = menu.id;
                }
                metrics.forEach(item => {
                    if(menu.key == item.dimensionId){
                        menu['cycles_' + item.cycleId] = '';
                        if(item.deviation){
                            menu['cycles_' + item.cycleId] = item.deviation
                        }
                    }
                });
            });

            dataSource = dimensions;
            if(dimensionIds && dimensionIds.length){
                let array = [];
                dimensionIds.forEach(dimensionId => {
                    dimensions.forEach(item => {
                        if(dimensionId == item.key && array.indexOf(item) == -1){
                            array.push(item);
                        }
                    });
                });
                dataSource = array;
            }
        }
        let pagination = {
            pageSize: 50,
            total: dataSource.length
        };
        const treeStyle = {
            minHeight: 'calc(100vh - 460px)',
            maxHeight: 'calc(100vh - 400px)',
            overflow:'auto'
        };
        let dataGridTableHtmlStyle = 'v-table-td',spinHtmlStyle = 'v-hide-div';
        if(!dimensions){
            dataGridTableHtmlStyle = 'v-hide-div';
            spinHtmlStyle = 'v-init-loading';
        }
        let model = models.getById(partId);
        const exportUrl = `/export/MetricSet?partId=${partId}&DimensionIds=${dimensionIds}&timeFrom=${sampleFormData.timeFrom}&timeTo=${this.state.sampleFormData.timeTo}&Limit=${sampleFormData.limit}&Codes=${sampleFormData.codes}`;
        return (
            <div>
                <div className='v-left-form'>
                    <SamplesSettingCard data={sampleFormData} onChange={this.getSamplesSettingFormData.bind(this)}></SamplesSettingCard>
                    <Card title={lang.pointSelect}>
                        <FeaturesMultipleTree style={treeStyle} multiple={true} lang={lang} regionId={regionId} model={model} current={selectedDimensionIdKeys}
                                              onPointIdChange={this.getDimensionIds.bind(this)}/>
                    </Card>
                    <div className='v-btn'>
                        <div className="v-query-btn">
                            <Button type="primary" loading={this.state.isLoading}  onClick={this.handleQuery.bind(this)}>{lang.query}</Button>
                        </div>
                    </div>
                </div>
                <div className='v-right-chart-top-tools'>
                    <div className='v-export-btn'>
                    <Button><a href={exportUrl}>{lang.export}</a></Button>
                    </div>
                </div>
                <div className='v-right-chart-content'>
                    <div className={dataGridTableHtmlStyle}>
                        <Table dataSource={dataSource} scroll={{x:true,y:true}} bodyStyle={tableStyle}  pagination={pagination} size='middle'
                               columns={columns} bordered/>
                    </div>
                    <div className={spinHtmlStyle}>
                        {lang.pleaseWaitLoadingData} <Spin />
                    </div>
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
        this.isMountedFlag = true;
        this.getGridData(this.props);
        const {partId} = this.props.params;
        if(partId){
            this.getModels(this.props,partId);
        }
    }

    componentWillReceiveProps(nextProps){
        const {partId} = nextProps.params;
        const isUpdate = nextProps.params.partId != this.props.params.partId ||
            nextProps.params.regionId != this.props.params.regionId;
        if(isUpdate){
            this.getGridData(nextProps);
        }
        if(partId != this.props.params.partId){
            this.getModels(nextProps,partId);
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    getModels(nowProps,partId){
        const {models} = nowProps;
        let model = models.getById(partId);
        if(model){
            let dimensions = model.get('dimensions');
            if(!dimensions){
                this.props.getModelDetailRequest({modelId:partId});
            }
        }
    }

    getDimensionIds(values){
        let keys = [];
        if(values && values.length){
            values.forEach(value => {
                const dimensionList = value.split('_');
                if(dimensionList[0] == 'dimension'){
                    keys.push(dimensionList[1]);
                }
            });
        }
        this.setState({
            selectedDimensionIdKeys: values,
            dimensionIds: keys
        });
    }

    getSamplesSettingFormData(values){
        this.setState({
            sampleFormData: values
        });
        webtop.setLocalStorageItem('sampleSetting',JSON.stringify(values));
    }

    handleQuery(){
        this.getGridData(this.props);
    }

    getGridData(nowProps){
        if (this.state.isLoading) {return false;}
        if(this.isMountedFlag){
            this.setState({isLoading : true});
        }
        const {sampleFormData} = this.state;
        const {partId} = nowProps.params;
        if(partId){
            let options = {
                timeFrom: sampleFormData.timeFrom,
                timeTo: sampleFormData.timeTo,
                modelId: partId,
                codes: sampleFormData.codes,
                limit: sampleFormData.limit,
                includeDimensionStatistic: false
            };
            getMetricSet(options).then(({response,body}) => {
                let result = body.metricSet;
                if(this.isMountedFlag){
                    this.setState({
                        cycles: result.cycles,
                        dimensions: result.dimensions,
                        metrics: result.metrics ,
                        isLoading : false
                    });
                }
            }).catch(err => {
                if(this.isMountedFlag) {
                    this.setState({isLoading: false});
                }
                nowProps.setError(err);
            });
        }else{
            if(this.isMountedFlag){
                this.setState({isLoading : false});
            }
            const {lang} = this.props;
            message.error(lang.noSelectedPart);
        }
    }
}

export default reduxUtility.connectComponent({
    component: DataGridPage,
    stateProps: [
        'lang',
        'appState',
        'models',
        'dimensions',
        'regions'
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest'
    ]
});
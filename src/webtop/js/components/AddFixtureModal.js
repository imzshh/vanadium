/**
 * Created by benyue.liu on 2017/1/12.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Modal,Button,Form,Input,Select,message} from 'antd';
const Option = Select.Option;

class AddFixtureModal extends Component {

    constructor(props){
        super(props);
        this.state = {
            fixtureCode: ''
        };
        this.stationCode = null;
    }

    render(){
        const {lang,visible,stations,stationId} = this.props;
        const {fixtureCode} = this.state;
        this.loopShops(stations);
        const formItemLayout = {
            labelCol: { span: 7 },
            wrapperCol: { span: 12 },
        };
        let fixtures = null,fixtureList = [],testList = [];
        if(stations && stationId){
            const model = stations.getById(stationId);
            fixtures = model ? model.get('fixtures') : null;
        }
        return (
            <Modal maskClosable={false} title={lang.addStation} visible={visible} onOk={this.handleSettingFixtureNameOk.bind(this)} onCancel={this.handleSettingCancel.bind(this)}>
                <div className="v-modal-body-padding">
                    <Form horizontal>
                        <Form.Item {...formItemLayout} label={lang.station}>
                            <p className="ant-form-text">{this.stationCode}</p>
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.benchmarkCode}>
                            <Input value={fixtureCode} onChange={this.handleFixtureNameChange.bind(this)} placeholder={lang.pleaseInputFixtureCode}/>
                        </Form.Item>
                    </Form>
                </div>
            </Modal>
        )
    }

    componentWillMount(){
        const {data} = this.props;
        if(data){
            this.setState({
                fixtureCode: data.name
            });
        }
    }

    componentDidMount(){
        const {stationId,stations,listFixturesRequest} = this.props;
        if(stations && stationId){
            const model = stations.getById(stationId);
            const fixtures = model ? model.get('fixtures') : null;
            !fixtures && listFixturesRequest(stationId);
        }
    }

    componentWillReceiveProps(nextProps){
        const {visible,data} = nextProps;
        if(visible != this.props.visible && visible){
            const {name} = data || {};
            this.setState({
                fixtureCode: name
            });
        }
    }

    componentDidUpdate(nextProps,nextState){
        const {stationId,stations,listFixturesRequest} = this.props;
        if(stationId != nextProps.stationId){
            if(stations && stationId){
                const model = stations.getById(stationId);
                const fixtures = model ? model.get('fixtures') : null;
                !fixtures && listFixturesRequest(stationId);
            }
        }
    }

    handleFixtureNameChange(e){
        this.setState({
            fixtureCode: e.target.value
        });
    }

    handleSettingFixtureNameOk(){
        const {stations,onChange,onShowModal,data} = this.props;
        const {fixtureCode} = this.state;
        this.loopShops(stations);
        if(onChange){
            let obj = {
                stationCode: this.stationCode,
                name: fixtureCode
            };
            if(data){
                obj = Object.assign({},data,obj);
            }
            onChange(obj);
        }
        if(onShowModal){
            onShowModal(false);
        }
    }

    handleSettingCancel(){
        const {onShowModal} = this.props;
        if(onShowModal){
            onShowModal(false);
        }
    }

    loopShops(stations){
        const {stationId} = this.props;
        stations && stations.map(station => {
            if(station.get('id') == stationId){
                this.stationCode = station.get('name');
            }
        });
    }
}

export default reduxUtility.connectComponent({
    component: AddFixtureModal,
    stateProps: [
        'lang',
        'stationGroups',
        'stations',
        'fixtures'
    ],
    actionProps: [
        'setError',
        'listStationsRequest',
        'listFixturesRequest'
    ]
});
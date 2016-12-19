/**
 * Created by benyue.liu on 2016/9/1.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Modal,Button,Form,Input,message} from 'antd';

class SettingFixtureNameModal extends Component {

    constructor(props){
        super(props);
        this.state = {
            fixtureCode: ''
        };
        this.stationCode = null;
    }

    render(){
        const {lang,visible,stationGroups} = this.props;
        const {fixtureCode} = this.state;
        this.loopShops(stationGroups);
        const formItemLayout = {
            labelCol: { span: 7 },
            wrapperCol: { span: 12 },
        };

        return (
            <Modal title={lang.addStation} visible={visible} onOk={this.handleSettingFixtureNameOk.bind(this)} onCancel={this.handleSettingCancel.bind(this)}>
                <div className="v-modal-body-padding">
                    <Form horizontal>
                        <Form.Item {...formItemLayout} label={`${lang.station}:`}>
                            <p className="ant-form-text">{this.stationCode}</p>
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={`${lang.benchmarkCode}:`}>
                            <Input value={fixtureCode} onChange={this.handleFixtureCodeChange.bind(this)}/>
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
        const {stationGroups, listStationsRequest} = this.props;
        if (!stationGroups || !stationGroups.count()) {
            listStationsRequest();
        }
    }

    componentWillReceiveProps(nextProps){
        const {visible,data} = nextProps;
        if(visible != this.props.visible && visible){
            if(data){
                this.setState({
                    fixtureCode: data.name
                });
            }else{
                this.setState({
                    fixtureCode: ''
                });
            }
        }
    }

    handleFixtureCodeChange(e){
        this.setState({
            fixtureCode: e.target.value
        });
    }

    handleSettingFixtureNameOk(){
        const {stationGroups,onChange,onShowModal,data} = this.props;
        const {fixtureCode} = this.state;
        this.loopShops(stationGroups);
        if(onChange){
            let obj = {
                stationCode: this.stationCode,
                fixtureCode: fixtureCode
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

    loopShops(stationGroups){
        const {stationId} = this.props;
        if (!stationGroups || !stationGroups.count()) {
            return null;
        }
        stationGroups.map(fixture => {
            const subGroups = fixture.get('subGroups');
            let type = fixture.get('type');
            if(type == 'productStation' && fixture.get('id') == stationId){
                this.stationCode = fixture.get('name');
            }
            this.loopShops(subGroups);
        });
    }
}

export default reduxUtility.connectComponent({
    component: SettingFixtureNameModal,
    stateProps: [
        'lang',
        'stationGroups'
    ],
    actionProps: [
        'setError',
        'listStationsRequest'
    ]
});
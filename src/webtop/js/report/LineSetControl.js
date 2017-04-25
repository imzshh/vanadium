/**
 * Created by benyue.liu on 2017/4/25.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import LineStyleModal from '../components/LineStyleModal';
import {Button} from 'antd';

class LineSetControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            modalVisible: false
        };
    }

    render(){
        const {lang,value} = this.props;
        const {modalVisible} = this.state;
        return (
            <Button style={{position: 'relative'}} onClick={this.handleOpenTextSettingModal.bind(this)}>
                {lang.addLine}
                <LineStyleModal data={value} visible={modalVisible}
                                onShowModal={this.handleHideModal.bind(this)} onChange={this.handleLineTypeChange.bind(this)}/>
            </Button>
        )
    }

    handleOpenTextSettingModal(){
        this.setState({
            modalVisible: true
        });
    }

    handleHideModal(){
        this.setState({
            modalVisible: false
        });
    }

    handleLineTypeChange(value){
        const {onChange} = this.props;
        onChange && onChange(value);
    }
}

export default reduxUtility.connectComponent({
    component: LineSetControl,
    stateProps: [
        'lang'
    ],
    actionProps: []
});
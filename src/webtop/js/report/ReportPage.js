/**
 * Created by benyue.liu on 2017/5/3.
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';

class ReportPage extends Component {

    render(){
        const { partId } = this.props.params || {};

        return (
            <div className="v-normal-container">
                {this.props.children}
            </div>
        )
    }

    componentWillMount(){
        const {appState} = this.props;
        const isLite = webtopUtility.isLiteApp(appState);
        isLite && this.context.router.push('/liteInfo');
    }
}

ReportPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: ReportPage,
    stateProps: [
        'lang',
        'appState'
    ],
    actionProps: [
        
    ]
})
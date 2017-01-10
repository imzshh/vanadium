/**
 * Created by benyue.liu on 2016/10/28.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';

import ThreeLevelNav from '../components/ThreeLevelNav';

class IssueListPage extends Component {

    render(){
        const {routes,lang,appState} = this.props;
        let url = `/PSProcess/issueList/`;
        const data = webtop.getIssueListSubNav({appState,url,lang});
        const divStyle = {
            position: 'relative',
            top: '30px',
            left: 0,
            padding: '0 10px',
            width: '100%',
            height: '100%'
        };
        return(
            <div>
                <ThreeLevelNav data={data} routes={routes} context={this.context}></ThreeLevelNav>
                <div style={divStyle}>
                    {this.props.children}
                </div>
            </div>
        )
    }

    componentWillMount(){
        const {appState} = this.props;
        const isLite = webtop.isLiteApp(appState);
        if(isLite){
            this.context.router.push('/liteInfo');
        }
    }
}

IssueListPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: IssueListPage,
    stateProps: [
        'lang',
        'appState'
    ],
    actionProps: [
        'setError'
    ]
});